'use server';

import { createApiError, createApiSuccess, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getSessionAction } from './auth';

export interface WaBotConfigView {
  id: string;
  apiBaseUrl: string;
  apiKeyPreview: string;
  isEnabled: boolean;
  status: 'CONNECTED' | 'DISCONNECTED' | 'ERROR';
  lastTestedAt?: string | null;
  lastError?: string | null;
  updatedAt: string;
  updatedBy?: string | null;
}

interface WaBotConfigRow {
  id: string;
  apiBaseUrl: string;
  encryptedApiKey: string;
  apiKeyPreview: string;
  isEnabled: boolean;
  status: 'CONNECTED' | 'DISCONNECTED' | 'ERROR';
  lastTestedAt?: string | null;
  lastError?: string | null;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string | null;
}

function getRuntimeEnv(): Record<string, string | undefined> {
  if (typeof process !== 'undefined' && process.env) return process.env as Record<string, string | undefined>;
  return {};
}

function getAppSupabaseUrl(): string {
  const env = getRuntimeEnv();
  if (env.NEW_SUPABASE_URL) return env.NEW_SUPABASE_URL;
  if (env.SUPABASE_URL) return env.SUPABASE_URL;
  throw new Error('Missing NEW_SUPABASE_URL');
}

function restHeaders(): Record<string, string> {
  const key = getRuntimeEnv().NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing NEW_SUPABASE_SERVICE_ROLE_KEY');
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Prefer: 'return=representation',
  };
}

async function requireSuperadmin() {
  const session = await getSessionAction();
  if (!session.success || !session.data?.user) {
    return { ok: false as const, response: createApiError(ERROR_CODES.UNAUTHORIZED, 'Sesi login tidak valid') };
  }
  if (session.data.user.role !== 'SUPERADMIN') {
    return { ok: false as const, response: createApiError(ERROR_CODES.FORBIDDEN, 'Hanya SUPERADMIN yang dapat mengelola API WA Bot') };
  }
  return { ok: true as const, user: session.data.user };
}

function normalizeBaseUrl(input: string): string {
  const url = new URL(input.trim());
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('URL harus menggunakan http atau https');
  url.pathname = url.pathname.replace(/\/+$/, '');
  url.search = '';
  url.hash = '';
  return url.toString().replace(/\/$/, '');
}

function previewKey(apiKey: string): string {
  const trimmed = apiKey.trim();
  if (trimmed.length <= 8) return '••••' + trimmed.slice(-2);
  return `${trimmed.slice(0, 4)}••••••••${trimmed.slice(-4)}`;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function base64ToBytes(input: string): Uint8Array {
  const binary = atob(input);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

async function getEncryptionKey(): Promise<CryptoKey> {
  const env = getRuntimeEnv();
  const secret = env.WA_BOT_ENCRYPTION_SECRET || env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('WA_BOT_ENCRYPTION_SECRET atau JWT_SECRET minimal 16 karakter diperlukan untuk menyimpan API key');
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function encryptApiKey(apiKey: string): Promise<string> {
  const key = await getEncryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(apiKey)));
  return `${bytesToBase64(iv)}.${bytesToBase64(encrypted)}`;
}

async function decryptApiKey(payload: string): Promise<string> {
  const [ivRaw, cipherRaw] = payload.split('.');
  if (!ivRaw || !cipherRaw) throw new Error('Format API key tersimpan tidak valid');
  const key = await getEncryptionKey();
  const iv = base64ToBytes(ivRaw);
  const cipher = base64ToBytes(cipherRaw);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, cipher as BufferSource);
  return new TextDecoder().decode(plain);
}

function toView(row: WaBotConfigRow): WaBotConfigView {
  return {
    id: row.id,
    apiBaseUrl: row.apiBaseUrl,
    apiKeyPreview: row.apiKeyPreview,
    isEnabled: row.isEnabled,
    status: row.status,
    lastTestedAt: row.lastTestedAt,
    lastError: row.lastError,
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
  };
}

async function fetchCurrentConfig(): Promise<WaBotConfigRow | null> {
  const res = await fetch(`${getAppSupabaseUrl()}/rest/v1/WaBotConfig?select=*&order=updatedAt.desc&limit=1`, { headers: restHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const rows = (await res.json()) as WaBotConfigRow[];
  return rows[0] ?? null;
}

export async function getWaBotConfig(): Promise<ApiResponse<WaBotConfigView | null>> {
  const auth = await requireSuperadmin();
  if (!auth.ok) return auth.response;
  try {
    const row = await fetchCurrentConfig();
    return createApiSuccess(row ? toView(row) : null);
  } catch (error) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, error instanceof Error ? error.message : 'Gagal mengambil konfigurasi WA Bot');
  }
}

export async function saveWaBotConfig(input: { apiBaseUrl: string; apiKey?: string; isEnabled: boolean }): Promise<ApiResponse<WaBotConfigView>> {
  const auth = await requireSuperadmin();
  if (!auth.ok) return auth.response;

  try {
    const apiBaseUrl = normalizeBaseUrl(input.apiBaseUrl);
    const existing = await fetchCurrentConfig();
    const now = new Date().toISOString();
    const payload: Record<string, unknown> = {
      apiBaseUrl,
      isEnabled: Boolean(input.isEnabled),
      status: input.isEnabled ? 'DISCONNECTED' : 'DISCONNECTED',
      lastError: null,
      updatedAt: now,
      updatedBy: auth.user.username,
    };

    if (input.apiKey?.trim()) {
      payload.encryptedApiKey = await encryptApiKey(input.apiKey.trim());
      payload.apiKeyPreview = previewKey(input.apiKey.trim());
    } else if (!existing) {
      return createApiError(ERROR_CODES.VALIDATION_ERROR, 'API key wajib diisi saat konfigurasi pertama kali');
    }

    const endpoint = existing
      ? `${getAppSupabaseUrl()}/rest/v1/WaBotConfig?id=eq.${encodeURIComponent(existing.id)}`
      : `${getAppSupabaseUrl()}/rest/v1/WaBotConfig`;
    const res = await fetch(endpoint, {
      method: existing ? 'PATCH' : 'POST',
      headers: restHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await res.text());
    const rows = (await res.json()) as WaBotConfigRow[];
    return createApiSuccess(toView(rows[0]));
  } catch (error) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, error instanceof Error ? error.message : 'Gagal menyimpan konfigurasi WA Bot');
  }
}

export async function testWaBotConnection(): Promise<ApiResponse<WaBotConfigView>> {
  const auth = await requireSuperadmin();
  if (!auth.ok) return auth.response;

  try {
    const current = await fetchCurrentConfig();
    if (!current) return createApiError(ERROR_CODES.NOT_FOUND, 'Konfigurasi WA Bot belum tersedia');
    if (!current.isEnabled) return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Aktifkan koneksi WA Bot terlebih dahulu');

    const apiKey = await decryptApiKey(current.encryptedApiKey);
    const healthUrl = `${current.apiBaseUrl.replace(/\/$/, '')}/health`;
    let status: 'CONNECTED' | 'ERROR' = 'ERROR';
    let lastError: string | null = null;

    try {
      const res = await fetch(healthUrl, {
        method: 'GET',
        headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) status = 'CONNECTED';
      else lastError = `Bot API merespons HTTP ${res.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'Gagal menghubungi Bot API';
    }

    const now = new Date().toISOString();
    const res = await fetch(`${getAppSupabaseUrl()}/rest/v1/WaBotConfig?id=eq.${encodeURIComponent(current.id)}`, {
      method: 'PATCH',
      headers: restHeaders(),
      body: JSON.stringify({ status, lastError, lastTestedAt: now, updatedAt: now, updatedBy: auth.user.username }),
    });
    if (!res.ok) throw new Error(await res.text());
    const rows = (await res.json()) as WaBotConfigRow[];
    return createApiSuccess(toView(rows[0]));
  } catch (error) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, error instanceof Error ? error.message : 'Gagal menguji koneksi WA Bot');
  }
}

function normalizeIndonesianPhone(phoneNumber: string): string {
  let cleanNumber = phoneNumber.replace(/\s+/g, '').replace(/[-().]/g, '');
  if (cleanNumber.startsWith('+62')) cleanNumber = cleanNumber.substring(1);
  else if (cleanNumber.startsWith('0')) cleanNumber = `62${cleanNumber.substring(1)}`;
  else if (!cleanNumber.startsWith('62')) cleanNumber = `62${cleanNumber}`;
  return cleanNumber;
}

export async function sendWaBotReminder(input: { phoneNumber: string; message: string }): Promise<ApiResponse<{ phoneNumber: string }>> {
  const session = await getSessionAction();
  if (!session.success || !session.data?.user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Sesi login tidak valid');
  }

  const message = input.message.trim();
  if (!input.phoneNumber.trim() || !message) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Nomor HP dan pesan wajib diisi');
  }

  try {
    const current = await fetchCurrentConfig();
    if (!current) return createApiError(ERROR_CODES.NOT_FOUND, 'Konfigurasi WA Bot belum tersedia');
    if (!current.isEnabled) return createApiError(ERROR_CODES.VALIDATION_ERROR, 'WA Bot belum diaktifkan');

    const apiKey = await decryptApiKey(current.encryptedApiKey);
    const phoneNumber = normalizeIndonesianPhone(input.phoneNumber);
    const endpoint = `${current.apiBaseUrl.replace(/\/$/, '')}/api/send-message`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
      body: JSON.stringify({ number: phoneNumber, message }),
      signal: AbortSignal.timeout(15000),
    });

    let payload: unknown = null;
    try { payload = await res.json(); } catch { payload = null; }
    const payloadMessage = typeof payload === 'object' && payload && 'message' in payload ? String((payload as { message?: unknown }).message ?? '') : '';
    const payloadSuccess = typeof payload === 'object' && payload && 'success' in payload ? Boolean((payload as { success?: unknown }).success) : res.ok;

    if (!res.ok || !payloadSuccess) {
      return createApiError(ERROR_CODES.INTERNAL_ERROR, payloadMessage || `WA Bot merespons HTTP ${res.status}`);
    }

    return createApiSuccess({ phoneNumber });
  } catch (error) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, error instanceof Error ? error.message : 'Gagal mengirim pengingat via WA Bot');
  }
}
