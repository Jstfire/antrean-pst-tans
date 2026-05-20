'use server';

import { createApiError, createApiSuccess, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { getAuthenticatedUser } from './auth';
import { resolveRolesForUsername, getAvailableRoles, updateRoleAccess } from './role-access';
import type { Role } from '~/lib/auth';

interface UserRow {
  username: string;
  roles: Role[];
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

export async function getUsers(): Promise<ApiResponse<UserRow[]>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const env = (function getRuntimeEnv() {
    if (typeof process !== 'undefined' && process.env) return process.env as Record<string, string | undefined>;
    return {};
  })();
  const supabaseUrl = (function () {
    if (env.NEW_SUPABASE_URL) return env.NEW_SUPABASE_URL;
    const dbUrl = env.NEW_DATABASE_URL || '';
    const match = dbUrl.match(/^postgres(?:ql)?:\/\/postgres\.([^:]+):/i);
    if (!match?.[1]) throw new Error('Unable to derive NEW_SUPABASE_URL');
    return `https://${match[1]}.supabase.co`;
  })();
  const key = env.NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing NEW_SUPABASE_SERVICE_ROLE_KEY');

  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: 'application/json',
  };

  // Get all unique usernames from UserRoleAccess
  const res = await fetch(`${supabaseUrl}/rest/v1/UserRoleAccess?select=username`, { headers });
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal mengambil data pengguna');
  }
  const rows = (await res.json()) as Array<{ username: string }>;

  const uniqueUsernames = Array.from(new Set(rows.map((r) => r.username)));

  const userRows: UserRow[] = await Promise.all(
    uniqueUsernames.map(async (username) => ({
      username,
      roles: await resolveRolesForUsername(username),
    }))
  );

  return createApiSuccess(userRows);
}

// Map alias for UI backwards compatibility
export const getUserRoles = getUsers;
export const updateRoleAccessProxy = updateRoleAccess;
export const getAvailableRolesProxy = getAvailableRoles;

export async function deleteUserAccess(username: string): Promise<ApiResponse<{ username: string }>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const normalized = username.trim();
  if (!normalized) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Username wajib diisi');
  }

  const env = (function getRuntimeEnv() {
    if (typeof process !== 'undefined' && process.env) return process.env as Record<string, string | undefined>;
    return {};
  })();
  const supabaseUrl = (function () {
    if (env.NEW_SUPABASE_URL) return env.NEW_SUPABASE_URL;
    const dbUrl = env.NEW_DATABASE_URL || '';
    const match = dbUrl.match(/^postgres(?:ql)?:\/\/postgres\.([^:]+):/i);
    if (!match?.[1]) throw new Error('Unable to derive NEW_SUPABASE_URL');
    return `https://${match[1]}.supabase.co`;
  })();
  const key = env.NEW_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing NEW_SUPABASE_SERVICE_ROLE_KEY');

  const res = await fetch(
    `${supabaseUrl}/rest/v1/UserRoleAccess?username=eq.${encodeURIComponent(normalized)}`,
    { method: 'DELETE', headers: { apikey: key, Authorization: `Bearer ${key}` } }
  );
  if (!res.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Gagal menghapus akses pengguna');
  }

  return createApiSuccess({ username: normalized });
}
