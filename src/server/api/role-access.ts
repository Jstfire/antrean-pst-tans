'use server';

import { createApiError, createApiSuccess, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';
import type { Role } from '~/lib/auth';

export interface RoleAccessRow {
  code: Role;
  name: string;
  description: string | null;
}

const DEFAULT_ROLES: RoleAccessRow[] = [
  { code: 'SUPERADMIN', name: 'Super Admin', description: 'Akses penuh termasuk kelola akses pengguna' },
  { code: 'ADMIN', name: 'Admin', description: 'Akses operasional aplikasi tanpa kelola akses global' },
  { code: 'VIEWER', name: 'Viewer', description: 'Akses semua menu operasional dan semua menu analitik tanpa menu master data' },
];

function getRuntimeEnv(): Record<string, string | undefined> {
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

function getAppSupabaseUrlFromEnv(env: Record<string, string | undefined>): string {
  if (env.NEW_SUPABASE_URL) {
    return env.NEW_SUPABASE_URL;
  }
  const dbUrl = env.NEW_DATABASE_URL || '';
  const match = dbUrl.match(/^postgres(?:ql)?:\/\/postgres\.([^:]+):/i);
  if (!match?.[1]) {
    throw new Error('Unable to derive NEW_SUPABASE_URL from NEW_DATABASE_URL');
  }
  return `https://${match[1]}.supabase.co`;
}

function appRestHeaders(): Record<string, string> {
  const env = getRuntimeEnv();
  const key = env.NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing NEW_SUPABASE_SERVICE_ROLE_KEY');
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Prefer: 'return=representation',
  };
}

export async function resolveRolesForUsername(username: string): Promise<Role[]> {
  const normalized = username.trim();
  if (!normalized) return [];

  const env = getRuntimeEnv();
  const supabaseUrl = getAppSupabaseUrlFromEnv(env);
  const headers = appRestHeaders();

  const roleMapResponse = await fetch(
    `${supabaseUrl}/rest/v1/UserRoleAccess?select=roleId&username=eq.${encodeURIComponent(normalized)}`,
    { headers }
  );

  if (!roleMapResponse.ok) {
    throw new Error(`UserRoleAccess lookup failed: ${roleMapResponse.status}`);
  }

  const roleMappings = (await roleMapResponse.json()) as Array<{ roleId: string }>;
  if (roleMappings.length === 0) return [];

  const roleIds = Array.from(new Set(roleMappings.map((item) => item.roleId).filter(Boolean)));
  const roleQuery = roleIds.map((id) => `id.eq.${id}`).join(',');
  const rolesResponse = await fetch(
    `${supabaseUrl}/rest/v1/AppRole?select=code&or=(${roleQuery})`,
    { headers }
  );

  if (!rolesResponse.ok) {
    throw new Error(`AppRole lookup failed: ${rolesResponse.status}`);
  }

  const rows = (await rolesResponse.json()) as Array<{ code: Role }>;
  return rows.map((row) => row.code);
}

export async function resolvePrimaryRoleForUsername(username: string): Promise<Role> {
  const roles = await resolveRolesForUsername(username);
  if (roles.includes('SUPERADMIN')) return 'SUPERADMIN';
  if (roles.includes('VIEWER')) return 'VIEWER';
  return 'ADMIN';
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

async function ensureDefaultRoles(): Promise<void> {
  const env = getRuntimeEnv();
  const supabaseUrl = getAppSupabaseUrlFromEnv(env);
  const headers = appRestHeaders();

  const checkRes = await fetch(`${supabaseUrl}/rest/v1/AppRole?select=code`, { headers });
  if (!checkRes.ok) return;
  const existing = (await checkRes.json()) as Array<{ code: Role }>;
  const existingCodes = new Set(existing.map((r) => r.code));

  const missing = DEFAULT_ROLES.filter((role) => !existingCodes.has(role.code));
  for (const role of missing) {
    await fetch(`${supabaseUrl}/rest/v1/AppRole`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ...role, updatedAt: new Date().toISOString() }),
    });
  }
}

export async function getAvailableRoles(): Promise<ApiResponse<RoleAccessRow[]>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  await ensureDefaultRoles();

  const env = getRuntimeEnv();
  const supabaseUrl = getAppSupabaseUrlFromEnv(env);
  const headers = appRestHeaders();

  const res = await fetch(`${supabaseUrl}/rest/v1/AppRole?select=code,name,description`, { headers });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil data peran');
  }
  const rows = (await res.json()) as Array<{ code: Role; name: string; description: string | null }>;
  const byCode = new Map<Role, RoleAccessRow>();
  for (const role of DEFAULT_ROLES) byCode.set(role.code, role);
  for (const row of rows) byCode.set(row.code, { code: row.code, name: row.name, description: row.description ?? byCode.get(row.code)?.description ?? null });
  return createApiSuccess(DEFAULT_ROLES.map((role) => byCode.get(role.code) ?? role));
}

export async function getRoleAccessByUsername(username: string): Promise<ApiResponse<Role[]>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const roles = await resolveRolesForUsername(username);
  return createApiSuccess(roles);
}

export async function updateRoleAccess(
  username: string,
  roles: Role[],
  allowExisting = true
): Promise<ApiResponse<{ username: string; roles: Role[] }>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const normalized = username.trim();
  if (!normalized) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Username wajib diisi');
  }

  await ensureDefaultRoles();

  const env = getRuntimeEnv();
  const supabaseUrl = getAppSupabaseUrlFromEnv(env);
  const headers = appRestHeaders();

  const selectedRole = roles[0];
  if (!selectedRole) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Role wajib dipilih');
  }

  const existingRes = await fetch(
    `${supabaseUrl}/rest/v1/UserRoleAccess?select=username&username=eq.${encodeURIComponent(normalized)}&limit=1`,
    { headers }
  );
  if (!existingRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal memeriksa akses pengguna');
  }
  const existingRows = (await existingRes.json()) as Array<{ username: string }>;
  if (!allowExisting && existingRows.length > 0) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Username sudah memiliki akses. Gunakan tombol Ubah Role pada tabel.');
  }

  // Get role IDs by code
  const codesQuery = `code.eq.${selectedRole}`;
  const availRes = await fetch(
    `${supabaseUrl}/rest/v1/AppRole?select=id,code&or=(${codesQuery})`,
    { headers }
  );
  if (!availRes.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil data peran');
  }
  const available = (await availRes.json()) as Array<{ id: string; code: Role }>;
  const role = available[0];
  if (!role) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Role tidak valid');
  }

  // Delete existing
  await fetch(`${supabaseUrl}/rest/v1/UserRoleAccess?username=eq.${encodeURIComponent(normalized)}`, {
    method: 'DELETE',
    headers,
  });

  // Insert the single active role for this username.
  await fetch(`${supabaseUrl}/rest/v1/UserRoleAccess`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      username: normalized,
      roleId: role.id,
      updatedAt: new Date().toISOString(),
    }),
  });

  return createApiSuccess({ username: normalized, roles: [role.code] });
}
