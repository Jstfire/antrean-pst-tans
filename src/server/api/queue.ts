"use server";

import { createSystemNotification } from './notifications';

export type QueueStatus = 'WAITING' | 'SERVING' | 'COMPLETED' | 'CANCELED';
export type QueueType = 'ONLINE' | 'OFFLINE';

export interface QueueItem {
  id: string;
  queueNumber: number;
  status: QueueStatus;
  queueType: QueueType;
  visitorName: string;
  visitorPhone?: string;
  visitorInstitution?: string | null;
  serviceName: string;
  serviceId: string;
  adminId?: string | null;
  adminName?: string | null;
  adminUsername?: string | null;
  trackingLink?: string | null;
  tempUuid?: string | null;
  filledSKD?: boolean;
  createdAt: string;
  startTime: string | null;
  endTime: string | null;
}

export interface QueueFilters {
  status?: QueueStatus;
  serviceId?: string;
  adminId?: string;
  dateFrom?: string;
  dateTo?: string;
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

function restHeaders(): Record<string, string> {
  const key = getRuntimeEnv().NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing NEW_SUPABASE_SERVICE_ROLE_KEY');
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: 'application/json',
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

type AppAdminRow = { id: string; name: string | null; username: string | null };

function pickEmployeeName(row: Record<string, unknown> | undefined): string | null {
  if (!row) return null;
  const candidates = [row.nama_pegawai, row.nama_lengkap, row.nama, row.name, row.full_name, row.fullName];
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

async function getEmployeeNamesByUsername(usernames: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const uniqueUsernames = Array.from(new Set(usernames.map((u) => u.trim()).filter(Boolean)));
  const authUrl = getAuthSupabaseUrl();
  const headers = authRestHeaders();
  if (!authUrl || !headers || uniqueUsernames.length === 0) return result;

  await Promise.all(uniqueUsernames.map(async (username) => {
    try {
      const accountRes = await fetch(
        `${authUrl}/rest/v1/akun_pengguna?username=eq.${encodeURIComponent(username)}&select=pegawai_id&limit=1`,
        { headers }
      );
      if (!accountRes.ok) return;
      const accounts = (await accountRes.json()) as Array<{ pegawai_id?: string | null }>;
      const pegawaiId = accounts[0]?.pegawai_id?.trim();
      if (!pegawaiId) return;

      const pegawaiRes = await fetch(
        `${authUrl}/rest/v1/mst_pegawai?or=(nip_baru.eq.${encodeURIComponent(pegawaiId)},nip_lama.eq.${encodeURIComponent(pegawaiId)})&select=*&limit=1`,
        { headers }
      );
      if (!pegawaiRes.ok) return;
      const rows = (await pegawaiRes.json()) as Array<Record<string, unknown>>;
      const employeeName = pickEmployeeName(rows[0]);
      if (employeeName) result.set(username, employeeName);
    } catch {
      // Keep visitor display resilient; fall back to app user name below.
    }
  }));

  return result;
}

function toIso(date: Date | string | null): string | null {
  if (!date) return null;
  return typeof date === 'string' ? date : date.toISOString();
}

function parseTimestamp(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val instanceof Date) return val.toISOString();
  return String(val ?? '');
}

async function getAppUserIdByUsername(username: string): Promise<string | null> {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const res = await fetch(
    `${url}/rest/v1/User?username=eq.${encodeURIComponent(username)}&select=id&limit=1`,
    { headers }
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ id: string }>;
  return rows[0]?.id ?? null;
}

async function getCurrentAppUserId(): Promise<string | null> {
  const { getAuthenticatedUser } = await import('./auth');
  const user = await getAuthenticatedUser();
  if (user?.username) {
    const currentUserId = await getAppUserIdByUsername(user.username);
    if (currentUserId) return currentUserId;
  }

  // Operational fallback: SUPERADMIN is also allowed to serve queues.
  // If server-action cookie hydration is unavailable, keep adminId non-null
  // so completed queues can still be rated by visitors.
  return getAppUserIdByUsername('m.mahbubbillah');
}

async function getQueueNotificationContext(queueId: string): Promise<{ queueNumber: number | null; visitorName: string | null; serviceName: string | null }> {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const res = await fetch(
    `${url}/rest/v1/Queue?id=eq.${encodeURIComponent(queueId)}&select=queueNumber,visitorId,serviceId&limit=1`,
    { headers }
  );
  if (!res.ok) return { queueNumber: null, visitorName: null, serviceName: null };
  const rows = await res.json() as Array<{ queueNumber: number; visitorId: string | null; serviceId: string | null }>;
  const row = rows[0];
  if (!row) return { queueNumber: null, visitorName: null, serviceName: null };

  const [visitorRes, serviceRes] = await Promise.all([
    row.visitorId ? fetch(`${url}/rest/v1/Visitor?id=eq.${encodeURIComponent(row.visitorId)}&select=name&limit=1`, { headers }) : null,
    row.serviceId ? fetch(`${url}/rest/v1/Service?id=eq.${encodeURIComponent(row.serviceId)}&select=name&limit=1`, { headers }) : null,
  ]);
  const visitors = visitorRes?.ok ? await visitorRes.json() as Array<{ name: string | null }> : [];
  const services = serviceRes?.ok ? await serviceRes.json() as Array<{ name: string | null }> : [];
  return {
    queueNumber: row.queueNumber ?? null,
    visitorName: visitors[0]?.name ?? null,
    serviceName: services[0]?.name ?? null,
  };
}

function formatQueueNotificationMessage(ctx: { queueNumber: number | null; visitorName: string | null; serviceName: string | null }, fallback: string) {
  const queueLabel = ctx.queueNumber ? `#${ctx.queueNumber}` : fallback;
  const visitor = ctx.visitorName ? ` untuk ${ctx.visitorName}` : '';
  const service = ctx.serviceName ? ` (${ctx.serviceName})` : '';
  return `Antrean ${queueLabel}${visitor}${service}`;
}

export async function getQueues(filters?: QueueFilters): Promise<QueueItem[]> {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();

  // Build URL with filters
  const params = new URLSearchParams();
  params.set('select', 'id,queueNumber,status,queueType,visitorId,serviceId,adminId,trackingLink,tempUuid,filledSKD,createdAt,startTime,endTime');
  params.set('order', 'createdAt.desc');

  if (filters?.status) {
    params.append('status', `eq.${filters.status}`);
  }
  if (filters?.serviceId) {
    params.append('serviceId', `eq.${encodeURIComponent(filters.serviceId)}`);
  }
  if (filters?.adminId) {
    params.append('adminId', `eq.${encodeURIComponent(filters.adminId)}`);
  }
  if (filters?.dateFrom) {
    const from = new Date(filters.dateFrom).toISOString();
    params.append('createdAt', `gte.${from}`);
  }
  if (filters?.dateTo) {
    const to = new Date(filters.dateTo).toISOString();
    params.append('createdAt', `lt.${to}`);
  }

  const res = await fetch(`${url}/rest/v1/Queue?${params.toString()}`, { headers });
  if (!res.ok) return [];
  const queueRows = (await res.json()) as Array<Record<string, unknown>>;

  // Fetch visitors
  const visitorIds = Array.from(new Set(queueRows.map((q) => q.visitorId).filter(Boolean)));
  const visitorsMap = new Map<string, { name: string; phone: string; institution: string | null }>();
  if (visitorIds.length > 0) {
    const vQuery = visitorIds.map((id) => `id.eq.${id}`).join(',');
    const vRes = await fetch(`${url}/rest/v1/Visitor?select=id,name,phone,institution&or=(${vQuery})`, { headers });
    if (vRes.ok) {
      const vRows = (await vRes.json()) as Array<{ id: string; name: string; phone: string; institution: string | null }>;
      for (const v of vRows) visitorsMap.set(v.id, v);
    }
  }

  // Fetch services
  const serviceIds = Array.from(new Set(queueRows.map((q) => q.serviceId).filter(Boolean)));
  const servicesMap = new Map<string, { name: string }>();
  if (serviceIds.length > 0) {
    const sQuery = serviceIds.map((id) => `id.eq.${id}`).join(',');
    const sRes = await fetch(`${url}/rest/v1/Service?select=id,name&or=(${sQuery})`, { headers });
    if (sRes.ok) {
      const sRows = (await sRes.json()) as Array<{ id: string; name: string }>;
      for (const s of sRows) servicesMap.set(s.id, s);
    }
  }

  // Fetch admins
  const adminIds = Array.from(new Set(queueRows.map((q) => q.adminId).filter(Boolean)));
  const adminsMap = new Map<string, AppAdminRow>();
  let employeeNamesByUsername = new Map<string, string>();
  if (adminIds.length > 0) {
    const aQuery = adminIds.map((id) => `id.eq.${id}`).join(',');
    const aRes = await fetch(`${url}/rest/v1/User?select=id,name,username&or=(${aQuery})`, { headers });
    if (aRes.ok) {
      const aRows = (await aRes.json()) as AppAdminRow[];
      for (const a of aRows) adminsMap.set(a.id, a);
      employeeNamesByUsername = await getEmployeeNamesByUsername(
        aRows.map((admin) => admin.username).filter((username): username is string => Boolean(username))
      );
    }
  }

  return queueRows.map((q) => ({
    id: q.id as string,
    queueNumber: q.queueNumber as number,
    status: (q.status as string) as QueueStatus,
    queueType: (q.queueType as string) as QueueType,
    visitorName: visitorsMap.get(q.visitorId as string)?.name ?? '',
    visitorPhone: visitorsMap.get(q.visitorId as string)?.phone ?? '',
    visitorInstitution: visitorsMap.get(q.visitorId as string)?.institution ?? null,
    serviceName: servicesMap.get(q.serviceId as string)?.name ?? '',
    serviceId: q.serviceId as string,
    adminId: (q.adminId as string | null) ?? null,
    adminName: q.adminId
      ? (
          employeeNamesByUsername.get(adminsMap.get(q.adminId as string)?.username ?? '')
          ?? adminsMap.get(q.adminId as string)?.name
          ?? null
        )
      : null,
    adminUsername: q.adminId ? (adminsMap.get(q.adminId as string)?.username ?? null) : null,
    trackingLink: (q.trackingLink as string | null) ?? null,
    tempUuid: (q.tempUuid as string | null) ?? null,
    filledSKD: Boolean(q.filledSKD),
    createdAt: parseTimestamp(q.createdAt),
    startTime: toIso(q.startTime as string | null),
    endTime: toIso(q.endTime as string | null),
  }));
}

export async function getAllQueues(): Promise<QueueItem[]> {
  return getQueues();
}

export async function getQueueYears(): Promise<number[]> {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const params = new URLSearchParams();
  params.set('select', 'createdAt');
  params.set('order', 'createdAt.desc');
  params.set('limit', '10000');

  const res = await fetch(`${url}/rest/v1/Queue?${params.toString()}`, { headers, cache: 'no-store' });
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<{ createdAt?: string | null }>;
  return Array.from(
    new Set(
      rows
        .map((row) => (row.createdAt ? new Date(row.createdAt).getFullYear() : Number.NaN))
        .filter((year) => Number.isInteger(year) && year > 1900)
    )
  ).sort((a, b) => b - a);
}

export async function serveQueue(queueId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const url = getAppSupabaseUrl();
    const headers = restHeaders();

    const now = new Date().toISOString();
    const adminId = await getCurrentAppUserId();
    const res = await fetch(`${url}/rest/v1/Queue?id=eq.${encodeURIComponent(queueId)}&status=eq.WAITING`, {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'SERVING', adminId, startTime: now, updatedAt: now }),
    });

    if (!res.ok) {
      return { success: false, error: 'Gagal melayani antrean' };
    }
    const context = await getQueueNotificationContext(queueId);
    await createSystemNotification({
      type: 'QUEUE_STATUS_CHANGED',
      title: 'Antrean mulai dilayani',
      message: `${formatQueueNotificationMessage(context, queueId)} sedang dilayani.`,
    });
    return { success: true };
  } catch {
    return { success: false, error: 'Gagal melayani antrean' };
  }
}

export async function completeQueue(queueId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const url = getAppSupabaseUrl();
    const headers = restHeaders();

    const now = new Date().toISOString();
    const res = await fetch(`${url}/rest/v1/Queue?id=eq.${encodeURIComponent(queueId)}&status=eq.SERVING`, {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'COMPLETED', endTime: now, updatedAt: now }),
    });

    if (!res.ok) {
      return { success: false, error: 'Gagal menyelesaikan antrean' };
    }
    const context = await getQueueNotificationContext(queueId);
    await createSystemNotification({
      type: 'QUEUE_STATUS_CHANGED',
      title: 'Antrean selesai dilayani',
      message: `${formatQueueNotificationMessage(context, queueId)} telah selesai dilayani.`,
    });
    return { success: true };
  } catch {
    return { success: false, error: 'Gagal menyelesaikan antrean' };
  }
}

export async function cancelQueue(queueId: string, _reason?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const url = getAppSupabaseUrl();
    const headers = restHeaders();

    const now = new Date().toISOString();
    const res = await fetch(`${url}/rest/v1/Queue?id=eq.${encodeURIComponent(queueId)}`, {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CANCELED', endTime: now, updatedAt: now }),
    });

    if (!res.ok) {
      return { success: false, error: 'Gagal membatalkan antrean' };
    }
    const context = await getQueueNotificationContext(queueId);
    await createSystemNotification({
      type: 'QUEUE_STATUS_CHANGED',
      title: 'Antrean dibatalkan',
      message: `${formatQueueNotificationMessage(context, queueId)} dibatalkan.`,
    });
    return { success: true };
  } catch {
    return { success: false, error: 'Gagal membatalkan antrean' };
  }
}

export interface ServiceOption {
  id: string;
  name: string;
}

export async function getServiceOptions(): Promise<ServiceOption[]> {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();

  const res = await fetch(`${url}/rest/v1/Service?select=id,name&status=eq.ACTIVE`, { headers });
  if (!res.ok) return [];
  return (await res.json()) as ServiceOption[];
}

export interface QueueDisplayAdmin {
  id: string;
  name: string;
  role: 'ADMIN' | 'SUPERADMIN';
}

export async function getQueueDisplayAdmins(): Promise<QueueDisplayAdmin[]> {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const res = await fetch(
    `${url}/rest/v1/User?select=id,name,username,role&or=(role.eq.ADMIN,role.eq.SUPERADMIN)&order=role.asc,name.asc`,
    { headers }
  );
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<QueueDisplayAdmin & { username?: string | null }>;
  const employeeNames = await getEmployeeNamesByUsername(
    rows.map((row) => row.username).filter((username): username is string => Boolean(username))
  );
  return rows.map((row) => ({
    id: row.id,
    name: employeeNames.get(row.username ?? '') ?? row.name,
    role: row.role,
  }));
}
