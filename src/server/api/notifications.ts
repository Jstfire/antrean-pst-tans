'use server';

import { createApiSuccess, createApiError, createHashedResponse, ERROR_CODES, type ApiResponse, type HashedResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';

export interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  userId: string | null;
  createdAt: string;
  updatedAt: string;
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
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Prefer: 'return=representation',
  };
}

function isUuid(value: string | null | undefined): value is string {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value ?? '');
}

export async function getNotifications(
  userId: string,
  hash?: string
): Promise<ApiResponse<HashedResponse<NotificationRow[]>>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const url = getAppSupabaseUrl();
  const headers = restHeaders();

  // Global notifications must still render even when auth IDs come from the legacy DB.
  const globalNotifsRes = await fetch(
    `${url}/rest/v1/Notification?userId=is.null&order=createdAt.desc`,
    { headers: { ...headers, Accept: 'application/json' } }
  );
  if (!globalNotifsRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil notifikasi global');
  }
  const globalNotifs = await globalNotifsRes.json();

  let userNotifs: unknown[] = [];
  if (isUuid(userId)) {
    const userNotifsRes = await fetch(
      `${url}/rest/v1/Notification?userId=eq.${encodeURIComponent(userId)}&order=createdAt.desc`,
      { headers }
    );
    if (!userNotifsRes.ok) {
      return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil notifikasi');
    }
    userNotifs = await userNotifsRes.json();
  }

  const allNotifications = [...userNotifs, ...globalNotifs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const typed: NotificationRow[] = allNotifications.map((n: Record<string, unknown>) => ({
    id: n.id as string,
    type: n.type as string,
    title: n.title as string,
    message: n.message as string,
    isRead: n.isRead as boolean,
    userId: n.userId as string | null,
    createdAt: n.createdAt as string,
    updatedAt: n.updatedAt as string,
  }));

  const hashed = await createHashedResponse(typed, hash);
  return createApiSuccess(hashed);
}

export async function markAsRead(
  notificationId: string
): Promise<ApiResponse<{ id: string }>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const now = new Date().toISOString();

  const checkRes = await fetch(
    `${url}/rest/v1/Notification?id=eq.${encodeURIComponent(notificationId)}&select=id`,
    { headers }
  );
  if (!checkRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal memeriksa notifikasi');
  }
  const existing = await checkRes.json();
  if (!existing || existing.length === 0) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Notifikasi tidak ditemukan');
  }

  await fetch(
    `${url}/rest/v1/Notification?id=eq.${encodeURIComponent(notificationId)}`,
    {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ isRead: true, updatedAt: now }),
    }
  );

  return createApiSuccess({ id: notificationId });
}

export async function markAllAsRead(
  userId: string
): Promise<ApiResponse<{ count: number }>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const url = getAppSupabaseUrl();
  const headers = restHeaders();
  const now = new Date().toISOString();

  const userFilter = isUuid(userId) ? `or=(userId.eq.${encodeURIComponent(userId)},userId.is.null)` : 'userId=is.null';
  const res = await fetch(
    `${url}/rest/v1/Notification?${userFilter}&isRead=eq.false`,
    {
      method: 'PATCH',
      headers: { ...headers, Prefer: 'return=representation' },
      body: JSON.stringify({ isRead: true, updatedAt: now }),
    }
  );

  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal menandai notifikasi');
  }

  const updated = await res.json();
  return createApiSuccess({ count: Array.isArray(updated) ? updated.length : 0 });
}

export async function createNotification(data: {
  type: string;
  title: string;
  message: string;
  userId?: string;
}): Promise<ApiResponse<NotificationRow>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const url = getAppSupabaseUrl();
  const headers = restHeaders();

  const res = await fetch(`${url}/rest/v1/Notification`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      type: data.type,
      title: data.title,
      message: data.message,
      userId: data.userId ?? null,
      updatedAt: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal membuat notifikasi');
  }

  const created = await res.json();
  const row = Array.isArray(created) ? created[0] : created;

  return createApiSuccess({
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    isRead: row.isRead,
    userId: row.userId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export async function createSystemNotification(data: {
  type: string;
  title: string;
  message: string;
  userId?: string | null;
}): Promise<NotificationRow | null> {
  try {
    const url = getAppSupabaseUrl();
    const headers = restHeaders();
    const now = new Date().toISOString();
    const res = await fetch(`${url}/rest/v1/Notification`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: data.type,
        title: data.title,
        message: data.message,
        userId: data.userId ?? null,
        isRead: false,
        updatedAt: now,
      }),
    });
    if (!res.ok) return null;
    const created = await res.json();
    const row = Array.isArray(created) ? created[0] : created;
    if (!row) return null;
    return {
      id: row.id,
      type: row.type,
      title: row.title,
      message: row.message,
      isRead: Boolean(row.isRead),
      userId: row.userId ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  } catch {
    return null;
  }
}