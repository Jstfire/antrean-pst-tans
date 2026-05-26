'use server';

import { createApiError, createApiSuccess, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getSessionAction } from './auth';

export interface SkdConfigData {
  year: number;
  url: string;
  narrative?: string | null;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

const DEFAULT_CONFIG: SkdConfigData = {
  year: 2025,
  url: 'https://s.bps.go.id/skd2025_bpsbusel',
  narrative: null,
};

function getRuntimeEnv(): Record<string, string | undefined> {
  if (typeof process !== 'undefined' && process.env) return process.env as Record<string, string | undefined>;
  return {};
}

function getSupabaseUrl(): string {
  const env = getRuntimeEnv();
  if (env.NEW_SUPABASE_URL) return env.NEW_SUPABASE_URL;
  const dbUrl = env.NEW_DATABASE_URL || '';
  const match = dbUrl.match(/^postgres(?:ql)?:\/\/postgres\.([^:]+):/i);
  if (!match?.[1]) throw new Error('Unable to derive NEW_SUPABASE_URL from NEW_DATABASE_URL');
  return `https://${match[1]}.supabase.co`;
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
    return { ok: false as const, response: createApiError(ERROR_CODES.FORBIDDEN, 'Hanya SUPERADMIN yang dapat mengubah konfigurasi SKD') };
  }
  return { ok: true as const, user: session.data.user };
}

export async function getSkdConfigAction(): Promise<ApiResponse<SkdConfigData>> {
  try {
    const url = `${getSupabaseUrl()}/rest/v1/skd_configs?order=updated_at.desc&limit=1`;
    const res = await fetch(url, { headers: restHeaders() });
    if (!res.ok) {
      // Table mungkin belum ada — return default
      return createApiSuccess(DEFAULT_CONFIG);
    }
    const rows = await res.json() as Array<{
      id?: string; year: number; url: string; narrative?: string | null;
      updated_at?: string | null; updated_by?: string | null;
    }>;
    if (!rows || rows.length === 0) return createApiSuccess(DEFAULT_CONFIG);
    const row = rows[0];
    return createApiSuccess({
      year: row.year ?? DEFAULT_CONFIG.year,
      url: row.url ?? DEFAULT_CONFIG.url,
      narrative: row.narrative ?? null,
      updatedAt: row.updated_at ?? null,
      updatedBy: row.updated_by ?? null,
    });
  } catch {
    return createApiSuccess(DEFAULT_CONFIG);
  }
}

export async function updateSkdConfigAction(
  input: { year: number; url: string; narrative?: string }
): Promise<ApiResponse<SkdConfigData>> {
  const auth = await requireSuperadmin();
  if (!auth.ok) return auth.response;

  try {
    const baseUrl = getSupabaseUrl();
    const payload = {
      year: input.year,
      url: input.url,
      narrative: input.narrative || null,
      updated_at: new Date().toISOString(),
      updated_by: auth.user.username,
    };

    // Cek apakah row sudah ada
    const checkRes = await fetch(`${baseUrl}/rest/v1/skd_configs?select=id&order=updated_at.desc&limit=1`, { headers: restHeaders() });
    const existing = checkRes.ok ? await checkRes.json() as Array<{ id: string }> : [];

    let res: Response;
    if (existing && existing.length > 0) {
      // PostgREST requires a real WHERE filter for PATCH; limit alone is rejected.
      res = await fetch(`${baseUrl}/rest/v1/skd_configs?id=eq.${encodeURIComponent(existing[0].id)}`, {
        method: 'PATCH',
        headers: restHeaders(),
        body: JSON.stringify(payload),
      });
    } else {
      // Insert baru
      res = await fetch(`${baseUrl}/rest/v1/skd_configs`, {
        method: 'POST',
        headers: restHeaders(),
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const err = await res.text();
      return createApiError(ERROR_CODES.INTERNAL_ERROR, `Gagal menyimpan: ${err}`);
    }

    return createApiSuccess({
      year: input.year,
      url: input.url,
      narrative: input.narrative || null,
      updatedAt: payload.updated_at,
      updatedBy: payload.updated_by,
    });
  } catch (e) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, `Error: ${e instanceof Error ? e.message : String(e)}`);
  }
}
