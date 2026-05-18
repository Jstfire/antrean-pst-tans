'use server';

import { eq, and, gte, lt, sql, desc, count } from 'drizzle-orm';
import { db } from '~/db/index';
import { queues, services, users } from '~/db/schema';
import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';

interface DashboardStats {
  totalToday: number;
  serving: number;
  waiting: number;
  completed: number;
  canceled: number;
  avgWaitTimeMinutes: number | null;
}

function getTodayRange() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  return { startOfDay, endOfDay };
}

export async function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const { startOfDay, endOfDay } = getTodayRange();
  const todayCondition = and(gte(queues.createdAt, startOfDay), lt(queues.createdAt, endOfDay));

  const [totalResult] = await db
    .select({ count: count() })
    .from(queues)
    .where(todayCondition);

  const [servingResult] = await db
    .select({ count: count() })
    .from(queues)
    .where(and(todayCondition, eq(queues.status, 'SERVING')));

  const [waitingResult] = await db
    .select({ count: count() })
    .from(queues)
    .where(and(todayCondition, eq(queues.status, 'WAITING')));

  const [completedResult] = await db
    .select({ count: count() })
    .from(queues)
    .where(and(todayCondition, eq(queues.status, 'COMPLETED')));

  const [canceledResult] = await db
    .select({ count: count() })
    .from(queues)
    .where(and(todayCondition, eq(queues.status, 'CANCELED')));

  // Average wait time: time between createdAt and startTime for completed/serving queues
  const [avgWaitResult] = await db
    .select({
      avgWait: sql<number | null>`AVG(EXTRACT(EPOCH FROM ("startTime" - "createdAt")) / 60)`,
    })
    .from(queues)
    .where(
      and(
        todayCondition,
        sql`"startTime" IS NOT NULL`
      )
    );

  return createApiSuccess({
    totalToday: totalResult.count,
    serving: servingResult.count,
    waiting: waitingResult.count,
    completed: completedResult.count,
    canceled: canceledResult.count,
    avgWaitTimeMinutes: avgWaitResult.avgWait ? Math.round(avgWaitResult.avgWait * 100) / 100 : null,
  });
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
  serviceDistribution: ServiceDistribution[];
  queueTypeDistribution: QueueTypeDistribution[];
  dailyTrends: DailyTrend[];
  adminPerformance: AdminPerformance[];
}

export async function getAnalytics(
  startDate: string
): Promise<ApiResponse<AnalyticsResult>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  // Service distribution
  const serviceDistribution = await db
    .select({
      serviceId: queues.serviceId,
      serviceName: services.name,
      count: count(),
    })
    .from(queues)
    .innerJoin(services, eq(queues.serviceId, services.id))
    .where(gte(queues.createdAt, start))
    .groupBy(queues.serviceId, services.name);

  // Queue type distribution
  const queueTypeDistribution = await db
    .select({
      queueType: queues.queueType,
      count: count(),
    })
    .from(queues)
    .where(gte(queues.createdAt, start))
    .groupBy(queues.queueType);

  // Daily trends
  const dailyTrends = await db
    .select({
      date: sql<string>`TO_CHAR("createdAt"::date, 'YYYY-MM-DD')`,
      count: count(),
    })
    .from(queues)
    .where(gte(queues.createdAt, start))
    .groupBy(sql`"createdAt"::date`)
    .orderBy(sql`"createdAt"::date`);

  // Admin performance
  const adminPerformance = await db
    .select({
      adminId: queues.adminId,
      adminName: users.name,
      served: count(),
      avgServiceTimeMinutes: sql<number | null>`AVG(EXTRACT(EPOCH FROM ("endTime" - "startTime")) / 60)`,
    })
    .from(queues)
    .innerJoin(users, eq(queues.adminId, users.id))
    .where(
      and(
        gte(queues.createdAt, start),
        eq(queues.status, 'COMPLETED')
      )
    )
    .groupBy(queues.adminId, users.name);

  return createApiSuccess({
    serviceDistribution: serviceDistribution as ServiceDistribution[],
    queueTypeDistribution: queueTypeDistribution as QueueTypeDistribution[],
    dailyTrends: dailyTrends as DailyTrend[],
    adminPerformance: adminPerformance.map((ap) => ({
      adminId: ap.adminId as string,
      adminName: ap.adminName,
      served: ap.served,
      avgServiceTimeMinutes: ap.avgServiceTimeMinutes
        ? Math.round(ap.avgServiceTimeMinutes * 100) / 100
        : null,
    })),
  });
}

interface ExportRow {
  queueNumber: number;
  status: string;
  queueType: string;
  visitorName: string;
  serviceName: string;
  adminName: string | null;
  startTime: Date | null;
  endTime: Date | null;
  createdAt: Date;
}

export async function exportData(
  startDate: string,
  format: 'json' | 'csv'
): Promise<ApiResponse<{ data: string; filename: string; mimeType: string }>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const result = await db.query.queues.findMany({
    where: gte(queues.createdAt, start),
    with: {
      visitor: true,
      service: true,
      admin: true,
    },
    orderBy: [desc(queues.createdAt)],
  });

  const rows: ExportRow[] = result.map((q) => ({
    queueNumber: q.queueNumber,
    status: q.status,
    queueType: q.queueType,
    visitorName: q.visitor?.name ?? '',
    serviceName: q.service?.name ?? '',
    adminName: q.admin?.name ?? null,
    startTime: q.startTime,
    endTime: q.endTime,
    createdAt: q.createdAt,
  }));

  if (format === 'json') {
    return createApiSuccess({
      data: JSON.stringify(rows, null, 2),
      filename: `export-${startDate}.json`,
      mimeType: 'application/json',
    });
  }

  // CSV format
  const headers = ['No Antrean', 'Status', 'Tipe', 'Nama Pengunjung', 'Layanan', 'Admin', 'Waktu Mulai', 'Waktu Selesai', 'Dibuat'];
  const csvRows = rows.map((r) =>
    [
      r.queueNumber,
      r.status,
      r.queueType,
      `"${r.visitorName}"`,
      `"${r.serviceName}"`,
      r.adminName ? `"${r.adminName}"` : '',
      r.startTime ? r.startTime.toISOString() : '',
      r.endTime ? r.endTime.toISOString() : '',
      r.createdAt.toISOString(),
    ].join(',')
  );

  const csvContent = [headers.join(','), ...csvRows].join('\n');

  return createApiSuccess({
    data: csvContent,
    filename: `export-${startDate}.csv`,
    mimeType: 'text/csv',
  });
}
