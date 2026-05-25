"use server";

import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';

interface DisplayVideoRow {
  id: string;
  title: string;
  videoUrl: string;
  videoType: 'youtube' | 'google_drive';
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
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

async function requireDashboardAdmin(): Promise<ApiResponse<never> | null> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }
  if (user.role !== 'SUPERADMIN' && user.role !== 'ADMIN') {
    return createApiError(ERROR_CODES.FORBIDDEN, 'Hanya petugas dashboard yang dapat mengakses');
  }
  return null;
}

// Public: Get active videos for tampilan-antrean
export async function getDisplayVideos(): Promise<ApiResponse<DisplayVideoRow[]>> {
  const url = `${getAppSupabaseUrl()}/rest/v1/DisplayVideo?select=*&isActive=eq.true&order=displayOrder.asc`;
  const res = await fetch(url, { headers: restHeaders(), cache: 'no-store' });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil data video');
  }
  const rows = (await res.json()) as DisplayVideoRow[];
  return createApiSuccess(rows);
}

// SUPERADMIN: Get all videos (including inactive)
export async function getAllDisplayVideos(): Promise<ApiResponse<DisplayVideoRow[]>> {
  const authError = await requireDashboardAdmin();
  if (authError) return authError;
  const url = `${getAppSupabaseUrl()}/rest/v1/DisplayVideo?select=*&order=displayOrder.asc`;
  const res = await fetch(url, { headers: restHeaders() });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil semua data video');
  }
  const rows = (await res.json()) as DisplayVideoRow[];
  return createApiSuccess(rows);
}

// SUPERADMIN: Create new video
export async function createDisplayVideo(data: {
  title: string;
  videoUrl: string;
  videoType: 'youtube' | 'google_drive';
  displayOrder: number;
}): Promise<ApiResponse<DisplayVideoRow>> {
  const authError = await requireDashboardAdmin();
  if (authError) return authError;
  const url = `${getAppSupabaseUrl()}/rest/v1/DisplayVideo`;
  const res = await fetch(url, {
    method: 'POST',
    headers: restHeaders(),
    body: JSON.stringify({
      title: data.title,
      videoUrl: data.videoUrl,
      videoType: data.videoType,
      displayOrder: data.displayOrder,
      isActive: true,
      updatedAt: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal membuat video');
  }
  const created = (await res.json()) as DisplayVideoRow[];
  return createApiSuccess(created[0]);
}

// SUPERADMIN: Update video
export async function updateDisplayVideo(
  id: string,
  data: {
    title?: string;
    videoUrl?: string;
    videoType?: 'youtube' | 'google_drive';
    isActive?: boolean;
    displayOrder?: number;
  }
): Promise<ApiResponse<DisplayVideoRow>> {
  const authError = await requireDashboardAdmin();
  if (authError) return authError;
  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.videoUrl !== undefined) updateData.videoUrl = data.videoUrl;
  if (data.videoType !== undefined) updateData.videoType = data.videoType;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.displayOrder !== undefined) updateData.displayOrder = data.displayOrder;
  updateData.updatedAt = new Date().toISOString();
  const url = `${getAppSupabaseUrl()}/rest/v1/DisplayVideo?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: restHeaders(),
    body: JSON.stringify(updateData),
  });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengupdate video');
  }
  const updated = (await res.json()) as DisplayVideoRow[];
  if (!updated[0]) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Video tidak ditemukan');
  }
  return createApiSuccess(updated[0]);
}

// SUPERADMIN: Delete video
export async function deleteDisplayVideo(id: string): Promise<ApiResponse<{ id: string }>> {
  const authError = await requireDashboardAdmin();
  if (authError) return authError;
  const url = `${getAppSupabaseUrl()}/rest/v1/DisplayVideo?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: restHeaders(),
  });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal menghapus video');
  }
  const deleted = (await res.json()) as DisplayVideoRow[];
  if (!deleted[0]) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Video tidak ditemukan');
  }
  return createApiSuccess({ id: deleted[0].id });
}
