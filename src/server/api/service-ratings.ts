"use server";

import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';

interface ServiceRatingRow {
  id: string;
  queueId: string;
  adminId: string;
  rating: number;
  feedback: string | null;
  createdAt: string;
}

function getRuntimeEnv(): Record<string, string | undefined> {
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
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

function getServiceRoleKey(): string {
  const env = getRuntimeEnv();
  const key = env.NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing NEW_SUPABASE_SERVICE_ROLE_KEY');
  return key;
}

function getAuthSupabaseUrl(): string {
  const env = getRuntimeEnv();
  if (env.SUPABASE_URL) return env.SUPABASE_URL;
  const dbUrl = env.DATABASE_URL || '';
  const match = dbUrl.match(/^postgres(?:ql)?:\/\/postgres\.([^:]+):/i);
  if (!match?.[1]) throw new Error('Unable to derive auth Supabase URL');
  return `https://${match[1]}.supabase.co`;
}

function getAuthSupabaseKey(): string {
  const env = getRuntimeEnv();
  const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY;
  if (!key) throw new Error('Missing auth Supabase key');
  return key;
}

function pickEmployeeName(row: Record<string, unknown> | undefined): string | null {
  if (!row) return null;
  const candidates = [row.nama_lengkap, row.nama_pegawai, row.nama, row.name, row.full_name, row.fullName];
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

function restHeaders() {
  const key = getServiceRoleKey();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Prefer: 'return=representation',
  };
}

async function requireAuth(): Promise<ApiResponse<never> | null> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }
  return null;
}

// Public: Submit rating after service completion
export async function submitServiceRating(data: {
  queueId: string;
  adminId: string;
  rating: number;
  feedback?: string;
}): Promise<ApiResponse<ServiceRatingRow>> {
  // Validate rating range
  if (data.rating < 1 || data.rating > 5) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Rating harus antara 1-5 bintang');
  }

  const url = `${getAppSupabaseUrl()}/rest/v1/ServiceRating`;
  const res = await fetch(url, {
    method: 'POST',
    headers: restHeaders(),
    body: JSON.stringify({
      queueId: data.queueId,
      adminId: data.adminId,
      rating: data.rating,
      feedback: data.feedback || null,
    }),
  });

  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal menyimpan rating');
  }

  const created = (await res.json()) as ServiceRatingRow[];
  return createApiSuccess(created[0]);
}

// Admin: Get ratings for specific admin (staff performance)
export async function getAdminRatings(
  adminId: string,
  startDate?: string,
  endDate?: string
): Promise<ApiResponse<ServiceRatingRow[]>> {
  const authError = await requireAuth();
  if (authError) return authError;

  let url = `${getAppSupabaseUrl()}/rest/v1/ServiceRating?select=*&adminId=eq.${encodeURIComponent(adminId)}&order=createdAt.desc`;
  
  if (startDate) {
    url += `&createdAt=gte.${encodeURIComponent(startDate)}`;
  }
  if (endDate) {
    url += `&createdAt=lte.${encodeURIComponent(endDate)}`;
  }

  const res = await fetch(url, { headers: restHeaders() });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil data rating');
  }

  const rows = (await res.json()) as ServiceRatingRow[];
  return createApiSuccess(rows);
}

// Admin: Get rating statistics for an admin
export async function getAdminRatingStats(
  adminId: string,
  startDate?: string,
  endDate?: string
): Promise<ApiResponse<{
  totalRatings: number;
  averageRating: number;
  ratingDistribution: { [key: number]: number };
}>> {
  const authError = await requireAuth();
  if (authError) return authError;

  const ratingsResult = await getAdminRatings(adminId, startDate, endDate);
  if (!ratingsResult.success) {
    return { success: false, error: ratingsResult.error };
  }

  const ratings = ratingsResult.data;
  const totalRatings = ratings.length;
  
  if (totalRatings === 0) {
    return createApiSuccess({
      totalRatings: 0,
      averageRating: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });
  }

  const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
  const averageRating = sum / totalRatings;

  const ratingDistribution: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  ratings.forEach((r) => {
    ratingDistribution[r.rating] = (ratingDistribution[r.rating] || 0) + 1;
  });

  return createApiSuccess({
    totalRatings,
    averageRating: Math.round(averageRating * 100) / 100,
    ratingDistribution,
  });
}

// Get stats for all admins (for staff performance dashboard)
export async function getAllAdminRatingStats(): Promise<ApiResponse<{
  adminId: string;
  adminName: string;
  totalRatings: number;
  averageRating: number;
  ratingDistribution: { rating: number; count: number }[];
  recentFeedback: string[];
}[]>> {
  const authError = await requireAuth();
  if (authError) return authError;

  const ratingsResult = await getAllServiceRatings();
  if (!ratingsResult.success) {
    return { success: false, error: ratingsResult.error };
  }

  const ratings = ratingsResult.data;
  const adminMap = new Map<string, typeof ratings>();
  for (const r of ratings) {
    if (!adminMap.has(r.adminId)) adminMap.set(r.adminId, []);
    adminMap.get(r.adminId)!.push(r);
  }

  const employeeNameMap = new Map<string, string | null>();
  const uniqueUsernames = Array.from(new Set(Array.from(adminMap.keys()).filter(Boolean)));
  const authUrl = getAuthSupabaseUrl();
  const headers: Record<string, string> = {
    apikey: getAuthSupabaseKey(),
    Authorization: `Bearer ${getAuthSupabaseKey()}`,
    Accept: 'application/json',
  };

  await Promise.all(uniqueUsernames.map(async (username) => {
    try {
      const res = await fetch(
        `${authUrl}/rest/v1/mst_pegawai?username=eq.${encodeURIComponent(username)}&select=*&limit=1`,
        { headers },
      );
      const rows = res.ok ? (await res.json() as Array<Record<string, unknown>>) : [];
      employeeNameMap.set(username, pickEmployeeName(rows[0]) ?? null);
    } catch {
      employeeNameMap.set(username, null);
    }
  }));

  const stats = Array.from(adminMap.entries()).map(([adminId, adminRatings]) => {
    const totalRatings = adminRatings.length;
    const averageRating = totalRatings > 0
      ? adminRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings
      : 0;
    const dist: Record<number, number> = {};
    adminRatings.forEach(r => { dist[r.rating] = (dist[r.rating] || 0) + 1; });
    const ratingDistribution = [1, 2, 3, 4, 5].map(n => ({ rating: n, count: dist[n] || 0 }));
    const recentFeedback = adminRatings
      .filter(r => r.feedback)
      .slice(0, 5)
      .map(r => r.feedback as string);
    return {
      adminId,
      adminName: employeeNameMap.get(adminId) ?? adminId,
      totalRatings,
      averageRating: Math.round(averageRating * 100) / 100,
      ratingDistribution,
      recentFeedback,
    };
  });

  return createApiSuccess(stats);
}

// Admin: Get all ratings (for dashboard/reports)
export async function getAllServiceRatings(
  startDate?: string,
  endDate?: string
): Promise<ApiResponse<ServiceRatingRow[]>> {
  const authError = await requireAuth();
  if (authError) return authError;

  let url = `${getAppSupabaseUrl()}/rest/v1/ServiceRating?select=*&order=createdAt.desc`;
  
  if (startDate) {
    url += `&createdAt=gte.${encodeURIComponent(startDate)}`;
  }
  if (endDate) {
    url += `&createdAt=lte.${encodeURIComponent(endDate)}`;
  }

  const res = await fetch(url, { headers: restHeaders() });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil semua data rating');
  }

  const rows = (await res.json()) as ServiceRatingRow[];
  return createApiSuccess(rows);
}
