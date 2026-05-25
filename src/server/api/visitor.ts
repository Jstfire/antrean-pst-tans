'use server';

import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { validateInput, SubmitVisitorFormSchema } from '~/lib/validators';
import { nanoid } from 'nanoid';
import { getJakartaDayBounds } from '~/lib/jakarta-date';
import { createSystemNotification } from './notifications';

type QueueType = 'ONLINE' | 'OFFLINE';

interface QrCodeInfo {
  id: string;
  staticUuid: string;
  path: string;
  createdAt: string;
}

interface TempLinkResult {
  tempUuid: string;
  expiresAt: string;
}

interface ActiveServiceItem {
  id: string;
  name: string;
}

interface QueueTrackingResult {
  id: string;
  queueNumber: number;
  status: 'WAITING' | 'SERVING' | 'COMPLETED' | 'CANCELED';
  queueType: QueueType;
  serviceName: string;
  adminId: string | null;
  adminName: string | null;
  createdAt: string;
  startTime: string | null;
  endTime: string | null;
  filledSKD: boolean;
}

interface SubmitResult {
  queueId: string;
  queueNumber: number;
  trackingLink: string;
}

const DEFAULT_PUBLIC_QR_UUID = 'akses-publik';
const DEFAULT_PUBLIC_QR_PATH = `/form-pengunjung/${DEFAULT_PUBLIC_QR_UUID}`;

const DEFAULT_FALLBACK_SERVICE_NAME = 'Layanan Umum';

function getTodayRange() {
  const { start, end } = getJakartaDayBounds();
  return { startOfDay: start, endOfDay: end };
}

function getRuntimeEnv(): Record<string, string | undefined> {
  if (typeof process !== 'undefined' && process.env) return process.env as Record<string, string | undefined>;
  return {};
}

function getAppSupabaseUrl(): string {
  const env = getRuntimeEnv();
  if (env.NEW_SUPABASE_URL) return env.NEW_SUPABASE_URL;
  const dbUrl = env.NEW_DATABASE_URL || '';
  const match = dbUrl.match(/^postgres(?:ql)?:\/\/postgres\.([^:]+):/i);
  if (!match?.[1]) throw new Error('Unable to derive app Supabase URL');
  return `https://${match[1]}.supabase.co`;
}

function restHeaders(withJson = false): Record<string, string> {
  const key = getRuntimeEnv().NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing NEW_SUPABASE_SERVICE_ROLE_KEY');
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: 'application/json',
    ...(withJson ? { 'Content-Type': 'application/json', Prefer: 'return=representation' } : {}),
  };
}


function getAuthSupabaseUrl(): string | null {
  return getRuntimeEnv().SUPABASE_URL ?? null;
}

function authRestHeaders(): Record<string, string> | null {
  const key = getRuntimeEnv().SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: 'application/json',
  };
}

function pickEmployeeName(row: Record<string, unknown> | undefined): string | null {
  if (!row) return null;
  const candidates = [row.nama_pegawai, row.nama_lengkap, row.nama, row.name, row.full_name, row.fullName];
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

async function getEmployeeNameByUsername(username: string | null | undefined): Promise<string | null> {
  const authUrl = getAuthSupabaseUrl();
  const headers = authRestHeaders();
  const normalized = username?.trim();
  if (!authUrl || !headers || !normalized) return null;

  try {
    const accountRes = await fetch(
      `${authUrl}/rest/v1/akun_pengguna?username=eq.${encodeURIComponent(normalized)}&select=pegawai_id&limit=1`,
      { headers }
    );
    if (!accountRes.ok) return null;
    const accounts = await accountRes.json() as Array<{ pegawai_id?: string | null }>;
    const pegawaiId = accounts[0]?.pegawai_id?.trim();
    if (!pegawaiId) return null;

    const pegawaiRes = await fetch(
      `${authUrl}/rest/v1/mst_pegawai?or=(nip_baru.eq.${encodeURIComponent(pegawaiId)},nip_lama.eq.${encodeURIComponent(pegawaiId)})&select=*&limit=1`,
      { headers }
    );
    if (!pegawaiRes.ok) return null;
    const rows = await pegawaiRes.json() as Array<Record<string, unknown>>;
    return pickEmployeeName(rows[0]);
  } catch {
    return null;
  }
}

export async function validateQrUuid(staticUuid: string): Promise<ApiResponse<TempLinkResult>> {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();

  if (!staticUuid || staticUuid.trim().length === 0) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'UUID tidak valid');
  }

  const normalizedUuid = staticUuid.trim();

  if (normalizedUuid === DEFAULT_PUBLIC_QR_UUID) {
    return createApiSuccess({
      tempUuid: DEFAULT_PUBLIC_QR_UUID,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }

  const qrRes = await fetch(
    `${url}/rest/v1/QRCode?staticUuid=eq.${encodeURIComponent(normalizedUuid)}&select=id`,
    { headers }
  );
  if (!qrRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal memeriksa QR Code');
  }
  const qrRows = await qrRes.json() as Array<{ id: string }>;
  if (qrRows.length === 0) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'QR Code tidak ditemukan');
  }

  const tempUuid = nanoid(32);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  const insertRes = await fetch(`${url}/rest/v1/TempVisitorLink`, {
    method: 'POST',
    headers: restHeaders(true),
    body: JSON.stringify({ uuid: tempUuid, expiresAt }),
  });
  if (!insertRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal membuat link sementara');
  }

  return createApiSuccess({ tempUuid, expiresAt });
}

export async function getActiveServices(): Promise<ApiResponse<ActiveServiceItem[]>> {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();

  const activeRes = await fetch(`${url}/rest/v1/Service?select=id,name&status=eq.ACTIVE&order=name.asc`, {
    headers,
  });
  if (!activeRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil layanan aktif');
  }

  const activeRows = await activeRes.json() as ActiveServiceItem[];
  if (activeRows.length > 0) {
    return createApiSuccess(activeRows);
  }

  const fallbackRes = await fetch(`${url}/rest/v1/Service?select=id,name&order=name.asc`, {
    headers,
  });
  if (!fallbackRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil layanan fallback');
  }

  const fallbackRows = await fallbackRes.json() as ActiveServiceItem[];
  if (fallbackRows.length > 0) {
    return createApiSuccess(fallbackRows);
  }

  const createDefaultRes = await fetch(`${url}/rest/v1/Service`, {
    method: 'POST',
    headers: restHeaders(true),
    body: JSON.stringify({
      name: DEFAULT_FALLBACK_SERVICE_NAME,
      status: 'ACTIVE',
      updatedAt: new Date().toISOString(),
    }),
  });
  if (!createDefaultRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal membuat layanan default');
  }

  const createdRows = await createDefaultRes.json() as Array<{ id: string; name: string }>;
  const created = createdRows[0];
  if (!created) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Layanan default tidak terbentuk');
  }

  return createApiSuccess([{ id: created.id, name: created.name }]);
}

export async function getQrCodeInfo(): Promise<ApiResponse<QrCodeInfo>> {
  return createApiSuccess({
    id: DEFAULT_PUBLIC_QR_UUID,
    staticUuid: DEFAULT_PUBLIC_QR_UUID,
    path: DEFAULT_PUBLIC_QR_PATH,
    createdAt: new Date(0).toISOString(),
  });
}

export async function submitVisitorForm(data: {
  name: string;
  phone: string;
  institution?: string;
  email?: string;
  serviceId: string;
  queueType: QueueType;
  tempUuid: string;
}): Promise<ApiResponse<SubmitResult>> {
  const url = getAppSupabaseUrl();
  const validation = validateInput(SubmitVisitorFormSchema, data);
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  const validData = validation.data;

  let tempLink: { id: string; uuid: string; expiresAt: string; used: boolean } | null = null;

  if (validData.tempUuid !== DEFAULT_PUBLIC_QR_UUID) {
    const tempRes = await fetch(
      `${url}/rest/v1/TempVisitorLink?uuid=eq.${encodeURIComponent(validData.tempUuid)}&select=id,uuid,expiresAt,used&limit=1`,
      { headers: restHeaders() }
    );
    if (!tempRes.ok) {
      return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal memeriksa link pendaftaran');
    }
    const tempRows = await tempRes.json() as Array<{ id: string; uuid: string; expiresAt: string; used: boolean }>;
    tempLink = tempRows[0] ?? null;
    if (!tempLink) {
      return createApiError(ERROR_CODES.NOT_FOUND, 'Link pendaftaran tidak valid');
    }
    if (tempLink.used) {
      return createApiError(ERROR_CODES.CONFLICT, 'Link pendaftaran sudah digunakan');
    }
    if (new Date() > new Date(tempLink.expiresAt)) {
      return createApiError(ERROR_CODES.CONFLICT, 'Link pendaftaran sudah kedaluwarsa');
    }
  }

  const serviceRes = await fetch(
    `${url}/rest/v1/Service?id=eq.${encodeURIComponent(validData.serviceId)}&select=id,name,status&limit=1`,
    { headers: restHeaders() }
  );
  if (!serviceRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal memeriksa layanan');
  }
  const serviceRows = await serviceRes.json() as Array<{ id: string; name?: string | null; status?: string }>;
  if (serviceRows.length === 0) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Layanan tidak ditemukan');
  }

  const visitorInsertRes = await fetch(`${url}/rest/v1/Visitor`, {
    method: 'POST',
    headers: restHeaders(true),
    body: JSON.stringify({
      name: validData.name,
      phone: validData.phone,
      institution: validData.institution ?? null,
      email: validData.email ?? null,
      updatedAt: new Date().toISOString(),
    }),
  });
  if (!visitorInsertRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal membuat data pengunjung');
  }
  const visitors = await visitorInsertRes.json() as Array<{ id: string }>;
  const visitor = visitors[0];

  const { startOfDay, endOfDay } = getTodayRange();
  const queueMaxRes = await fetch(
    `${url}/rest/v1/Queue?select=queueNumber&createdAt=gte.${encodeURIComponent(startOfDay.toISOString())}&createdAt=lt.${encodeURIComponent(endOfDay.toISOString())}&order=queueNumber.desc&limit=1`,
    { headers: restHeaders() }
  );
  if (!queueMaxRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil nomor antrean terakhir');
  }
  const queueMaxRows = await queueMaxRes.json() as Array<{ queueNumber: number }>;
  const nextQueueNumber = (queueMaxRows[0]?.queueNumber ?? 0) + 1;

  const trackingLink = nanoid(16);
  const queueTempUuid = validData.tempUuid === DEFAULT_PUBLIC_QR_UUID ? null : validData.tempUuid;
  const queueInsertRes = await fetch(`${url}/rest/v1/Queue`, {
    method: 'POST',
    headers: restHeaders(true),
    body: JSON.stringify({
      queueNumber: nextQueueNumber,
      status: 'WAITING',
      queueType: validData.queueType,
      visitorId: visitor.id,
      serviceId: validData.serviceId,
      tempUuid: queueTempUuid,
      trackingLink,
      updatedAt: new Date().toISOString(),
    }),
  });
  if (!queueInsertRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal membuat antrean');
  }
  const queueRows = await queueInsertRes.json() as Array<{ id: string }>;
  const queue = queueRows[0];

  if (tempLink) {
    await fetch(`${url}/rest/v1/TempVisitorLink?id=eq.${encodeURIComponent(tempLink.id)}`, {
      method: 'PATCH',
      headers: restHeaders(true),
      body: JSON.stringify({ used: true }),
    });
  }

  await createSystemNotification({
    type: 'QUEUE_CREATED',
    title: 'Antrean baru masuk',
    message: `Antrean #${nextQueueNumber} untuk ${validData.name} (${serviceRows[0]?.name ?? 'Layanan'}) telah masuk.`,
  });

  return createApiSuccess({
    queueId: queue.id,
    queueNumber: nextQueueNumber,
    trackingLink,
  });
}

export async function trackQueue(tempUuid: string): Promise<ApiResponse<QueueTrackingResult | null>> {
  const url = getAppSupabaseUrl();
  if (!tempUuid || tempUuid.trim().length === 0) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Tracking ID tidak valid');
  }

  async function fetchBy(field: 'trackingLink' | 'tempUuid') {
    const res = await fetch(
      `${url}/rest/v1/Queue?${field}=eq.${encodeURIComponent(tempUuid)}&select=id,queueNumber,status,queueType,serviceId,adminId,createdAt,startTime,endTime,filledSKD&limit=1`,
      { headers: restHeaders() }
    );
    if (!res.ok) return null;
    const rows = await res.json() as Array<Record<string, unknown>>;
    return rows[0] ?? null;
  }

  let row = await fetchBy('trackingLink');
  if (!row) row = await fetchBy('tempUuid');
  if (!row) return createApiSuccess(null);

  const serviceId = row.serviceId as string;
  const serviceRes = await fetch(
    `${url}/rest/v1/Service?id=eq.${encodeURIComponent(serviceId)}&select=name&limit=1`,
    { headers: restHeaders() }
  );
  const serviceRows = serviceRes.ok ? (await serviceRes.json() as Array<{ name: string }>) : [];

  const adminId = (row.adminId as string | null) ?? null;
  let adminName: string | null = null;
  if (adminId) {
    const adminRes = await fetch(
      `${url}/rest/v1/User?id=eq.${encodeURIComponent(adminId)}&select=name,username&limit=1`,
      { headers: restHeaders() }
    );
    const adminRows = adminRes.ok ? (await adminRes.json() as Array<{ name: string | null; username: string | null }>) : [];
    adminName = (await getEmployeeNameByUsername(adminRows[0]?.username)) ?? adminRows[0]?.name ?? null;
  }

  return createApiSuccess({
    id: row.id as string,
    queueNumber: row.queueNumber as number,
    status: row.status as QueueTrackingResult['status'],
    queueType: row.queueType as QueueType,
    serviceName: serviceRows[0]?.name ?? '',
    adminId,
    adminName,
    createdAt: row.createdAt as string,
    startTime: (row.startTime as string | null) ?? null,
    endTime: (row.endTime as string | null) ?? null,
    filledSKD: Boolean(row.filledSKD),
  });
}

export async function recordSkdLinkClick(queueId: string): Promise<ApiResponse<{ id: string }>> {
  if (!queueId || queueId.trim().length === 0) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Queue ID tidak valid');
  }

  await createSystemNotification({
    type: 'SKD_LINK_CLICKED',
    title: 'Pengunjung membuka link SKD',
    message: `Pengunjung telah klik link SKD untuk antrean ${queueId}.`,
  });

  return createApiSuccess({ id: queueId });
}

export async function updateSkdStatus(queueId: string, filled: boolean): Promise<ApiResponse<{ id: string }>> {
  const url = getAppSupabaseUrl();
  if (!queueId || queueId.trim().length === 0) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Queue ID tidak valid');
  }

  const existingRes = await fetch(
    `${url}/rest/v1/Queue?id=eq.${encodeURIComponent(queueId)}&select=id&limit=1`,
    { headers: restHeaders() }
  );
  if (!existingRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal memeriksa antrean');
  }
  const existingRows = await existingRes.json() as Array<{ id: string }>;
  if (existingRows.length === 0) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Antrean tidak ditemukan');
  }

  const now = new Date().toISOString();
  const updateRes = await fetch(`${url}/rest/v1/Queue?id=eq.${encodeURIComponent(queueId)}`, {
    method: 'PATCH',
    headers: restHeaders(true),
    body: JSON.stringify({ filledSKD: filled, updatedAt: now }),
  });
  if (!updateRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengupdate status SKD');
  }

  if (filled) {
    await createSystemNotification({
      type: 'SKD_FILLED',
      title: 'SKD telah diisi',
      message: `Pengunjung telah mengisi SKD untuk antrean ${queueId}.`,
    });
  }

  return createApiSuccess({ id: queueId });
}
