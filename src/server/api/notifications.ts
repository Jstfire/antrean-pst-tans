'use server';

import { eq, and, desc, isNull } from 'drizzle-orm';
import { db } from '~/db/index';
import { notifications } from '~/db/schema';
import { createApiSuccess, createApiError, createHashedResponse, ERROR_CODES, type ApiResponse, type HashedResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export async function getNotifications(
  userId: string,
  hash?: string
): Promise<ApiResponse<HashedResponse<NotificationRow[]>>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const result = await db
    .select()
    .from(notifications)
    .where(
      // Get notifications for this user OR global notifications (userId is null)
      and(
        eq(notifications.userId, userId)
      )
    )
    .orderBy(desc(notifications.createdAt));

  // Also get global notifications
  const globalNotifs = await db
    .select()
    .from(notifications)
    .where(isNull(notifications.userId))
    .orderBy(desc(notifications.createdAt));

  const allNotifications = [...result, ...globalNotifs].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  const hashed = await createHashedResponse(allNotifications as NotificationRow[], hash);
  return createApiSuccess(hashed);
}

export async function markAsRead(
  notificationId: string
): Promise<ApiResponse<{ id: string }>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const [existing] = await db
    .select()
    .from(notifications)
    .where(eq(notifications.id, notificationId))
    .limit(1);

  if (!existing) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Notifikasi tidak ditemukan');
  }

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.id, notificationId));

  return createApiSuccess({ id: notificationId });
}

export async function markAllAsRead(
  userId: string
): Promise<ApiResponse<{ count: number }>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const result = await db
    .update(notifications)
    .set({ isRead: true })
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.isRead, false)
      )
    )
    .returning();

  return createApiSuccess({ count: result.length });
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

  const [created] = await db
    .insert(notifications)
    .values({
      type: data.type,
      title: data.title,
      message: data.message,
      userId: data.userId ?? null,
    })
    .returning();

  return createApiSuccess(created as NotificationRow);
}
