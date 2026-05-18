"use server";

import { db } from '~/db';
import { queues, visitors, services } from '~/db/schema';
import { eq, desc, and, gte, lte, sql } from 'drizzle-orm';

export type QueueStatus = 'WAITING' | 'SERVING' | 'COMPLETED' | 'CANCELED';
export type QueueType = 'ONLINE' | 'OFFLINE';

export interface QueueItem {
  id: string;
  queueNumber: number;
  status: QueueStatus;
  queueType: QueueType;
  visitorName: string;
  serviceName: string;
  serviceId: string;
  createdAt: string;
  startTime: string | null;
  endTime: string | null;
}

export interface QueueFilters {
  status?: QueueStatus;
  serviceId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function getQueues(filters?: QueueFilters): Promise<QueueItem[]> {
  const conditions = [];

  if (filters?.status) {
    conditions.push(eq(queues.status, filters.status));
  }
  if (filters?.serviceId) {
    conditions.push(eq(queues.serviceId, filters.serviceId));
  }
  if (filters?.dateFrom) {
    conditions.push(gte(queues.createdAt, new Date(filters.dateFrom)));
  }
  if (filters?.dateTo) {
    conditions.push(lte(queues.createdAt, new Date(filters.dateTo)));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const results = await db
    .select({
      id: queues.id,
      queueNumber: queues.queueNumber,
      status: queues.status,
      queueType: queues.queueType,
      visitorName: visitors.name,
      serviceName: services.name,
      serviceId: queues.serviceId,
      createdAt: queues.createdAt,
      startTime: queues.startTime,
      endTime: queues.endTime,
    })
    .from(queues)
    .innerJoin(visitors, eq(queues.visitorId, visitors.id))
    .innerJoin(services, eq(queues.serviceId, services.id))
    .where(whereClause)
    .orderBy(desc(queues.createdAt));

  return results.map((r) => ({
    ...r,
    status: r.status as QueueStatus,
    queueType: r.queueType as QueueType,
    createdAt: r.createdAt.toISOString(),
    startTime: r.startTime?.toISOString() ?? null,
    endTime: r.endTime?.toISOString() ?? null,
  }));
}

export async function getAllQueues(): Promise<QueueItem[]> {
  return getQueues();
}

export async function serveQueue(queueId: string): Promise<{ success: boolean; error?: string }> {
  try {
    await db
      .update(queues)
      .set({
        status: 'SERVING',
        startTime: new Date(),
      })
      .where(and(eq(queues.id, queueId), eq(queues.status, 'WAITING')));

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Gagal melayani antrean' };
  }
}

export async function completeQueue(queueId: string): Promise<{ success: boolean; error?: string }> {
  try {
    await db
      .update(queues)
      .set({
        status: 'COMPLETED',
        endTime: new Date(),
      })
      .where(and(eq(queues.id, queueId), eq(queues.status, 'SERVING')));

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Gagal menyelesaikan antrean' };
  }
}

export async function cancelQueue(queueId: string, _reason?: string): Promise<{ success: boolean; error?: string }> {
  try {
    await db
      .update(queues)
      .set({
        status: 'CANCELED',
        endTime: new Date(),
      })
      .where(eq(queues.id, queueId));

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Gagal membatalkan antrean' };
  }
}

export interface ServiceOption {
  id: string;
  name: string;
}

export async function getServiceOptions(): Promise<ServiceOption[]> {
  const results = await db
    .select({ id: services.id, name: services.name })
    .from(services)
    .where(eq(services.status, 'ACTIVE'));

  return results;
}
