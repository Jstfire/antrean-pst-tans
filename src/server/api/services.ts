'use server';

import { eq } from 'drizzle-orm';
import { db } from '~/db/index';
import { services } from '~/db/schema';
import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { validateInput, CreateServiceSchema, UpdateServiceSchema } from '~/lib/validators';
import { getAuthenticatedUser } from './auth';

type ServiceStatus = 'ACTIVE' | 'INACTIVE';

interface ServiceRow {
  id: string;
  name: string;
  status: ServiceStatus;
  createdAt: Date;
  updatedAt: Date;
}

export async function getServices(
  status?: ServiceStatus
): Promise<ApiResponse<ServiceRow[]>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const result = status
    ? await db.select().from(services).where(eq(services.status, status))
    : await db.select().from(services);

  return createApiSuccess(result as ServiceRow[]);
}

export async function createService(
  name: string
): Promise<ApiResponse<ServiceRow>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const validation = validateInput(CreateServiceSchema, { name });
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  const [created] = await db
    .insert(services)
    .values({ name: validation.data.name })
    .returning();

  return createApiSuccess(created as ServiceRow);
}

export async function updateService(
  id: string,
  data: { name?: string; status?: ServiceStatus }
): Promise<ApiResponse<ServiceRow>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const validation = validateInput(UpdateServiceSchema, data);
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  const [existing] = await db.select().from(services).where(eq(services.id, id)).limit(1);
  if (!existing) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Layanan tidak ditemukan');
  }

  const updateData: Record<string, string> = {};
  if (validation.data.name !== undefined) updateData.name = validation.data.name;
  if (validation.data.status !== undefined) updateData.status = validation.data.status;

  const [updated] = await db
    .update(services)
    .set(updateData)
    .where(eq(services.id, id))
    .returning();

  return createApiSuccess(updated as ServiceRow);
}

export async function deleteService(
  id: string
): Promise<ApiResponse<{ id: string }>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }

  const [existing] = await db.select().from(services).where(eq(services.id, id)).limit(1);
  if (!existing) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'Layanan tidak ditemukan');
  }

  await db.delete(services).where(eq(services.id, id));

  return createApiSuccess({ id });
}
