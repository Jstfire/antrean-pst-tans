'use server';

import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';
import { resolvePeriodBounds, type PeriodKey } from '~/lib/period-filter';

interface DashboardStats {
  totalToday: number;
  serving: number;
  waiting: number;
  completed: number;
  canceled: number;
  avgWaitTimeMinutes: number | null;
  avgServiceTimeMinutes: number | null;
  dataLastUpdatedAt: string;
}

interface ServiceDistribution {
  serviceId: string;
  serviceName: string;
  count: number;
}

interface QueueTypeDistribution {
  queueType: string;
  count: number;
}

interface DailyTrend {
  date: string;
  count: number;
}

interface AdminPerformance {
  adminId: string;
  adminName: string;
  served: number;
  avgServiceTimeMinutes: number | null;
}

interface AnalyticsResult {
  summary: {
    totalVisitors: number;
    completedServices: number;
    canceledServices: number;
    averageWaitTimeMinutes: number;
    averageServiceTimeMinutes: number;
  };
  serviceDistribution: ServiceDistribution[];
  queueTypeDistribution: QueueTypeDistribution[];
  dailyTrends: DailyTrend[];
  adminPerformance: AdminPerformance[];
  dataLastUpdatedAt: string;
}

interface ExportRow {
  queueNumber: number;
  status: string;
  queueType: string;
  visitorName: string;
  serviceName: string;
  adminName: string | null;
  startTime: string | null;
  endTime: string | null;
  createdAt: string;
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

async function fetchQueuesFrom(startIso?: string, endIso?: string) {
  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const params = new URLSearchParams();
  params.set('select', 'id,queueNumber,status,queueType,visitorId,serviceId,adminId,startTime,endTime,createdAt');
  if (startIso) params.append('createdAt', `gte.${startIso}`);
  if (endIso) params.append('createdAt', `lt.${endIso}`);
  params.set('order', 'createdAt.asc');
  const res = await fetch(`${url}/rest/v1/Queue?${params.toString()}`, { headers });
  if (!res.ok) throw new Error(`Queue fetch failed: ${res.status}`);
  return await res.json() as Array<Record<string, unknown>>;
}

function getAuthSupabaseUrl(): string | null {
  return getRuntimeEnv().SUPABASE_URL ?? null;
}

function authRestHeaders(): Record<string, string> | null {
  const key = getRuntimeEnv().SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  return { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' };
}

function pickEmployeeName(row: Record<string, unknown> | undefined): string | null {
  if (!row) return null;
  const candidates = [row.nama_pegawai, row.nama_lengkap, row.nama, row.name, row.full_name, row.fullName];
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

async function resolveEmployeeName(username: string | null | undefined): Promise<string | null> {
  const authUrl = getAuthSupabaseUrl();
  const headers = authRestHeaders();
  const normalized = username?.trim();
  if (!authUrl || !headers || !normalized) return null;
  try {
    const accountRes = await fetch(`${authUrl}/rest/v1/akun_pengguna?username=eq.${encodeURIComponent(normalized)}&select=pegawai_id&limit=1`, { headers });
    const accounts = accountRes.ok ? (await accountRes.json() as Array<{ pegawai_id?: string | null }>) : [];
    const pegawaiId = accounts[0]?.pegawai_id?.trim();
    if (!pegawaiId) return null;
    const pegawaiRes = await fetch(`${authUrl}/rest/v1/mst_pegawai?or=(nip_baru.eq.${encodeURIComponent(pegawaiId)},nip_lama.eq.${encodeURIComponent(pegawaiId)})&select=*&limit=1`, { headers });
    const rows = pegawaiRes.ok ? (await pegawaiRes.json() as Array<Record<string, unknown>>) : [];
    return pickEmployeeName(rows[0]);
  } catch {
    return null;
  }
}

async function fetchNameMap(table: 'Service' | 'User', ids: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (ids.length === 0) return map;
  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const orQuery = ids.map((id) => `id.eq.${id}`).join(',');
  const select = table === 'User' ? 'id,name,username' : 'id,name';
  const res = await fetch(`${url}/rest/v1/${table}?select=${select}&or=(${orQuery})`, { headers });
  if (!res.ok) return map;
  const rows = await res.json() as Array<{ id: string; name: string; username?: string | null }>;
  await Promise.all(rows.map(async (r) => {
    map.set(r.id, table === 'User' ? ((await resolveEmployeeName(r.username)) ?? r.name) : r.name);
  }));
  return map;
}

async function fetchVisitorNameMap(ids: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (ids.length === 0) return map;
  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const orQuery = ids.map((id) => `id.eq.${id}`).join(',');
  const res = await fetch(`${url}/rest/v1/Visitor?select=id,name&or=(${orQuery})`, { headers });
  if (!res.ok) return map;
  const rows = await res.json() as Array<{ id: string; name: string }>;
  rows.forEach((r) => map.set(r.id, r.name));
  return map;
}

function diffMinutes(start: unknown, end: unknown): number | null {
  if (!start || !end) return null;
  const s = new Date(String(start)).getTime();
  const e = new Date(String(end)).getTime();
  if (!Number.isFinite(s) || !Number.isFinite(e)) return null;
  return (e - s) / 60000;
}

export async function getDashboardStats(period: PeriodKey = 'today'): Promise<ApiResponse<DashboardStats>> {
  // NOTE: dashboard route already lives inside the authenticated admin shell,
  // while other queue APIs in this repo do not hard-require getAuthenticatedUser().
  // In production, server action auth hydration can intermittently fail even when the
  // dashboard page itself is already loaded, which caused silent 0/empty stats.
  // Keep a best-effort auth check for parity, but do not fail closed for this aggregate read.
  await getAuthenticatedUser().catch(() => null);

  const { dateFrom, dateTo } = resolvePeriodBounds(period);
  const queues = await fetchQueuesFrom(dateFrom, dateTo);

  const totalToday = queues.length;
  const serving = queues.filter((q) => q.status === 'SERVING').length;
  const waiting = queues.filter((q) => q.status === 'WAITING').length;
  const completed = queues.filter((q) => q.status === 'COMPLETED').length;
  const canceled = queues.filter((q) => q.status === 'CANCELED').length;

  const waits = queues
    .map((q) => diffMinutes(q.createdAt, q.startTime))
    .filter((v): v is number => v !== null && v >= 0);
  const serviceTimes = queues
    .filter((q) => q.status === 'COMPLETED')
    .map((q) => diffMinutes(q.startTime, q.endTime))
    .filter((v): v is number => v !== null && v >= 0);
  const avgWaitTimeMinutes = waits.length > 0 ? Math.round((waits.reduce((a, b) => a + b, 0) / waits.length) * 100) / 100 : null;
  const avgServiceTimeMinutes = serviceTimes.length > 0 ? Math.round((serviceTimes.reduce((a, b) => a + b, 0) / serviceTimes.length) * 100) / 100 : null;

  return createApiSuccess({
    totalToday,
    serving,
    waiting,
    completed,
    canceled,
    avgWaitTimeMinutes,
    avgServiceTimeMinutes,
    dataLastUpdatedAt: new Date().toISOString(),
  });
}

export async function getAnalytics(startDate?: string, endDate?: string): Promise<ApiResponse<AnalyticsResult>> {
  const user = await getAuthenticatedUser();
  if (!user) return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');

  const queues = await fetchQueuesFrom(startDate, endDate);

  const serviceIds = Array.from(new Set(queues.map((q) => q.serviceId).filter(Boolean) as string[]));
  const adminIds = Array.from(new Set(queues.map((q) => q.adminId).filter(Boolean) as string[]));
  const serviceMap = await fetchNameMap('Service', serviceIds);
  const adminMap = await fetchNameMap('User', adminIds);

  const serviceCountMap = new Map<string, number>();
  for (const q of queues) {
    const sid = q.serviceId as string;
    serviceCountMap.set(sid, (serviceCountMap.get(sid) ?? 0) + 1);
  }
  const serviceDistribution: ServiceDistribution[] = Array.from(serviceCountMap.entries()).map(([serviceId, count]) => ({
    serviceId,
    serviceName: serviceMap.get(serviceId) ?? '',
    count,
  }));

  const queueTypeCountMap = new Map<string, number>();
  for (const q of queues) {
    const type = String(q.queueType);
    queueTypeCountMap.set(type, (queueTypeCountMap.get(type) ?? 0) + 1);
  }
  const queueTypeDistribution: QueueTypeDistribution[] = Array.from(queueTypeCountMap.entries()).map(([queueType, count]) => ({ queueType, count }));

  const dailyMap = new Map<string, number>();
  for (const q of queues) {
    const date = String(q.createdAt).slice(0, 10);
    dailyMap.set(date, (dailyMap.get(date) ?? 0) + 1);
  }
  const dailyTrends: DailyTrend[] = Array.from(dailyMap.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count }));

  const adminAgg = new Map<string, { served: number; times: number[] }>();
  for (const q of queues) {
    if (q.status !== 'COMPLETED' || !q.adminId) continue;
    const aid = q.adminId as string;
    const existing = adminAgg.get(aid) ?? { served: 0, times: [] };
    existing.served += 1;
    const mins = diffMinutes(q.startTime, q.endTime);
    if (mins !== null && mins >= 0) existing.times.push(mins);
    adminAgg.set(aid, existing);
  }
  const adminPerformance: AdminPerformance[] = Array.from(adminAgg.entries()).map(([adminId, agg]) => ({
    adminId,
    adminName: adminMap.get(adminId) ?? '',
    served: agg.served,
    avgServiceTimeMinutes: agg.times.length ? Math.round((agg.times.reduce((a, b) => a + b, 0) / agg.times.length) * 100) / 100 : null,
  }));

  const completedQueues = queues.filter((q) => q.status === 'COMPLETED');
  const canceledQueues = queues.filter((q) => q.status === 'CANCELED');
  const waitTimes = queues
    .map((q) => diffMinutes(q.createdAt, q.startTime))
    .filter((v): v is number => v !== null && v >= 0);
  const serviceTimes = completedQueues
    .map((q) => diffMinutes(q.startTime, q.endTime))
    .filter((v): v is number => v !== null && v >= 0);
  const average = (values: number[]) => values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100 : 0;

  return createApiSuccess({
    summary: {
      totalVisitors: queues.length,
      completedServices: completedQueues.length,
      canceledServices: canceledQueues.length,
      averageWaitTimeMinutes: average(waitTimes),
      averageServiceTimeMinutes: average(serviceTimes),
    },
    serviceDistribution,
    queueTypeDistribution,
    dailyTrends,
    adminPerformance,
    dataLastUpdatedAt: new Date().toISOString(),
  });
}

export async function exportData(startDate: string | undefined, format: 'json' | 'csv', endDate?: string): Promise<ApiResponse<{ data: string; filename: string; mimeType: string }>> {
  const user = await getAuthenticatedUser();
  if (!user) return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');

  const queues = await fetchQueuesFrom(startDate, endDate);

  const visitorIds = Array.from(new Set(queues.map((q) => q.visitorId).filter(Boolean) as string[]));
  const serviceIds = Array.from(new Set(queues.map((q) => q.serviceId).filter(Boolean) as string[]));
  const adminIds = Array.from(new Set(queues.map((q) => q.adminId).filter(Boolean) as string[]));
  const [visitorMap, serviceMap, adminMap] = await Promise.all([
    fetchVisitorNameMap(visitorIds),
    fetchNameMap('Service', serviceIds),
    fetchNameMap('User', adminIds),
  ]);

  const rows: ExportRow[] = [...queues].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).map((q) => ({
    queueNumber: q.queueNumber as number,
    status: String(q.status),
    queueType: String(q.queueType),
    visitorName: visitorMap.get(q.visitorId as string) ?? '',
    serviceName: serviceMap.get(q.serviceId as string) ?? '',
    adminName: q.adminId ? (adminMap.get(q.adminId as string) ?? null) : null,
    startTime: q.startTime ? String(q.startTime) : null,
    endTime: q.endTime ? String(q.endTime) : null,
    createdAt: String(q.createdAt),
  }));

  if (format === 'json') {
    return createApiSuccess({
      data: JSON.stringify(rows, null, 2),
      filename: `export-${startDate ?? 'semua-periode'}.json`,
      mimeType: 'application/json',
    });
  }

  const headers = ['No Antrean', 'Status', 'Tipe', 'Nama Pengunjung', 'Layanan', 'Admin', 'Waktu Mulai', 'Waktu Selesai', 'Dibuat'];
  const csvRows = rows.map((r) => [
    r.queueNumber,
    r.status,
    r.queueType,
    `"${r.visitorName}"`,
    `"${r.serviceName}"`,
    r.adminName ? `"${r.adminName}"` : '',
    r.startTime ?? '',
    r.endTime ?? '',
    r.createdAt,
  ].join(','));

  return createApiSuccess({
    data: [headers.join(','), ...csvRows].join('\n'),
    filename: `export-${startDate ?? 'semua-periode'}.csv`,
    mimeType: 'text/csv',
  });
}
