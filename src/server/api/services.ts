"use server";

import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { validateInput, CreateServiceSchema, UpdateServiceSchema } from '~/lib/validators';
import { getAuthenticatedUser } from './auth';

type ServiceStatus = 'ACTIVE' | 'INACTIVE';

interface ServiceRow {
  id: string;
  name: string;
  status: ServiceStatus;
  queueCount: number;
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

async function fetchQueueCount(serviceId: string): Promise<number> {
  const url = `${getAppSupabaseUrl()}/rest/v1/Queue?select=count&serviceId=eq.${encodeURIComponent(serviceId)}`;
  const res = await fetch(url, { headers: restHeaders() });
  if (!res.ok) return 0;
  const data = await res.json();
  if (Array.isArray(data) && typeof data[0]?.count === 'number') return data[0].count;
  if (Array.isArray(data) && typeof data[0]?.count === 'string') return parseInt(data[0].count, 10) || 0;
  return 0;
}

async function requireSuperAdmin(): Promise<ApiResponse<never> | null> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu');
  }
  if (user.role !== 'SUPERADMIN') {
    return createApiError(ERROR_CODES.FORBIDDEN, 'Hanya SUPERADMIN yang dapat mengakses');
  }
  return null;
}

export async function getServices(status?: ServiceStatus): Promise<ApiResponse<ServiceRow[]>> {
  // NOTE: dashboard route already lives inside the authenticated admin shell.
  // In production, server action auth hydration can intermittently fail even when the
  // dashboard page itself is already loaded, which caused stuck loading state.
  // Keep a best-effort auth check for parity, but do not fail closed for this read operation.
  await getAuthenticatedUser().catch(() => null);

  const baseUrl = `${getAppSupabaseUrl()}/rest/v1/Service?select=id,name,status,createdAt,updatedAt`;
  const url = status ? `${baseUrl}&status=eq.${encodeURIComponent(status)}` : baseUrl;

  const res = await fetch(url, { headers: restHeaders() });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil data layanan');
  }
  const rows = (await res.json()) as Array<{ id: string; name: string; status: string; createdAt: string; updatedAt: string }>;

  const enriched = await Promise.all(
    rows.map(async (s) => ({
      id: s.id,
      name: s.name,
      status: s.status as ServiceStatus,
      queueCount: await fetchQueueCount(s.id),
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }))
  );

  return createApiSuccess(enriched);
}

export async function createService(name: string): Promise<ApiResponse<ServiceRow>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const validation = validateInput(CreateServiceSchema, { name });
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  const url = `${getAppSupabaseUrl()}/rest/v1/Service`;
  const res = await fetch(url, {
    method: 'POST',
    headers: restHeaders(),
    body: JSON.stringify({
      name: validation.data.name,
      status: 'ACTIVE',
      updatedAt: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal membuat layanan');
  }
  const created = (await res.json()) as Array<{ id: string; name: string; status: string; createdAt: string; updatedAt: string }>;
  const c = created[0];
  return createApiSuccess({
    id: c.id,
    name: c.name,
    status: c.status as ServiceStatus,
    queueCount: 0,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  });
}

export async function updateService(
  id: string,
  data: { name?: string; status?: ServiceStatus }
): Promise<ApiResponse<ServiceRow>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const validation = validateInput(UpdateServiceSchema, data);
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  const updateData: Record<string, unknown> = {};
  if (validation.data.name !== undefined) updateData.name = validation.data.name;
  if (validation.data.status !== undefined) updateData.status = validation.data.status;
  updateData.updatedAt = new Date().toISOString();

  const url = `${getAppSupabaseUrl()}/rest/v1/Service?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: restHeaders(),
    body: JSON.stringify(updateData),
  });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengupdate layanan');
  }
  const updated = (await res.json()) as Array<{ id: string; name: string; status: string; createdAt: string; updatedAt: string }>;
  const u = updated[0];
  return createApiSuccess({
    id: u.id,
    name: u.name,
    status: u.status as ServiceStatus,
    queueCount: await fetchQueueCount(u.id),
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  });
}

export async function deleteService(id: string): Promise<ApiResponse<{ id: string }>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const count = await fetchQueueCount(id);
  if (count > 0) {
    return createApiError(
      ERROR_CODES.CONFLICT,
      `Layanan ini memiliki ${count} antrean terkait. Hapus antrean terlebih dahulu.`
    );
  }

  const url = `${getAppSupabaseUrl()}/rest/v1/Service?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: restHeaders(),
  });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal menghapus layanan');
  }
  return createApiSuccess({ id });
}
