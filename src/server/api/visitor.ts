'use server';

import { eq, and, gte, lt, sql, max } from 'drizzle-orm';
import { db } from '~/db/index';
import { queues, visitors, services, qrCodes, tempVisitorLinks } from '~/db/schema';
import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { validateInput, SubmitVisitorFormSchema } from '~/lib/validators';
import { nanoid } from 'nanoid';

type QueueType = 'ONLINE' | 'OFFLINE';

interface TempLinkResult {
  tempUuid: string;
  expiresAt: Date;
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
  createdAt: Date;
  startTime: Date | null;
  endTime: Date | null;
  filledSKD: boolean;
}

interface SubmitResult {
  queueId: string;
  queueNumber: number;
  trackingLink: string;
}

function getTodayRange() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  return { startOfDay, endOfDay };
}

export async function validateQrUuid(
  staticUuid: string
): Promise<ApiResponse<TempLinkResult>> {
  if (!staticUuid || staticUuid.trim().length === 0) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'UUID tidak valid');
  }

  // Check if QR code exists
  const [qrCode] = await db
    .select()
    .from(qrCodes)
    .where(eq(qrCodes.staticUuid, staticUuid))
    .limit(1);

  if (!qrCode) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'QR Code tidak ditemukan');
  }

  // Generate temp link with 30 minute expiry
  const tempUuid = nanoid(32);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await db.insert(tempVisitorLinks).values({
    uuid: tempUuid,
    expiresAt,
  });

  return createApiSuccess({ tempUuid, expiresAt });
}

export async function getActiveServices(): Promise<ApiResponse<ActiveServiceItem[]>> {
  const result = await db
    .select({ id: services.id, name: services.name })
    .from(services)
    .where(eq(services.status, 'ACTIVE'));

  return createApiSuccess(result);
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
  const validation = validateInput(SubmitVisitorFormSchema, data);
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  const validData = validation.data;

  // Validate temp link
  const [tempLink] = await db
    .select()
    .from(tempVisitorLinks)
    .where(eq(tempVisitorLinks.uuid, validData.tempUuid))
    .limit(1);

  if (!tempLink) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Link pendaftaran tidak valid');
  }

  if (tempLink.used) {
    return createApiError(ERROR_CODES.CONFLICT, 'Link pendaftaran sudah digunakan');
  }

  if (new Date() > tempLink.expiresAt) {
    return createApiError(ERROR_CODES.CONFLICT, 'Link pendaftaran sudah kedaluwarsa');
  }

  // Validate service exists and is active
  const [service] = await db
    .select()
    .from(services)
    .where(and(eq(services.id, validData.serviceId), eq(services.status, 'ACTIVE')))
    .limit(1);

  if (!service) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Layanan tidak ditemukan atau tidak aktif');
  }

  // Create visitor
  const [visitor] = await db
    .insert(visitors)
    .values({
      name: validData.name,
      phone: validData.phone,
      institution: validData.institution ?? null,
      email: validData.email ?? null,
    })
    .returning();

  // Get next queue number for today
  const { startOfDay, endOfDay } = getTodayRange();
  const [maxResult] = await db
    .select({ maxNum: max(queues.queueNumber) })
    .from(queues)
    .where(and(gte(queues.createdAt, startOfDay), lt(queues.createdAt, endOfDay)));

  const nextQueueNumber = (maxResult.maxNum ?? 0) + 1;

  // Generate tracking link
  const trackingLink = nanoid(16);

  // Create queue
  const [queue] = await db
    .insert(queues)
    .values({
      queueNumber: nextQueueNumber,
      status: 'WAITING',
      queueType: validData.queueType,
      visitorId: visitor.id,
      serviceId: validData.serviceId,
      tempUuid: validData.tempUuid,
      trackingLink,
    })
    .returning();

  // Mark temp link as used
  await db
    .update(tempVisitorLinks)
    .set({ used: true })
    .where(eq(tempVisitorLinks.id, tempLink.id));

  return createApiSuccess({
    queueId: queue.id,
    queueNumber: nextQueueNumber,
    trackingLink,
  });
}

export async function trackQueue(
  tempUuid: string
): Promise<ApiResponse<QueueTrackingResult | null>> {
  if (!tempUuid || tempUuid.trim().length === 0) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Tracking ID tidak valid');
  }

  const result = await db.query.queues.findFirst({
    where: eq(queues.trackingLink, tempUuid),
    with: {
      service: true,
    },
  });

  if (!result) {
    // Try by tempUuid field
    const resultByTemp = await db.query.queues.findFirst({
      where: eq(queues.tempUuid, tempUuid),
      with: {
        service: true,
      },
    });

    if (!resultByTemp) {
      return createApiSuccess(null);
    }

    return createApiSuccess({
      id: resultByTemp.id,
      queueNumber: resultByTemp.queueNumber,
      status: resultByTemp.status,
      queueType: resultByTemp.queueType,
      serviceName: resultByTemp.service?.name ?? '',
      createdAt: resultByTemp.createdAt,
      startTime: resultByTemp.startTime,
      endTime: resultByTemp.endTime,
      filledSKD: resultByTemp.filledSKD,
    });
  }

  return createApiSuccess({
    id: result.id,
    queueNumber: result.queueNumber,
    status: result.status,
    queueType: result.queueType,
    serviceName: result.service?.name ?? '',
    createdAt: result.createdAt,
    startTime: result.startTime,
    endTime: result.endTime,
    filledSKD: result.filledSKD,
  });
}

export async function updateSkdStatus(
  queueId: string,
  filled: boolean
): Promise<ApiResponse<{ id: string }>> {
  if (!queueId || queueId.trim().length === 0) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Queue ID tidak valid');
  }

  const [existing] = await db
    .select()
    .from(queues)
    .where(eq(queues.id, queueId))
    .limit(1);

  if (!existing) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Antrean tidak ditemukan');
  }

  await db
    .update(queues)
    .set({ filledSKD: filled })
    .where(eq(queues.id, queueId));

  return createApiSuccess({ id: queueId });
}
