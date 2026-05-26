'use server';

import { getCookie, setCookie, deleteCookie } from 'vinxi/http';
import {
  signJWT,
  verifyJWT,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_EXPIRY,
  COOKIE_OPTIONS,
  type User,
  type TokenPayload,
} from '~/lib/auth';
import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { validateInput, LoginSchema } from '~/lib/validators';
import { resolvePrimaryRoleForUsername } from './role-access';

interface PasswordVerifyResult {
  success: boolean;
  id?: number;
  username?: string;
  role_ids?: number[];
  error?: string;
}

function getRuntimeEnv(): Record<string, string | undefined> {
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

function serviceHeaders(key: string): Record<string, string> {
  return { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' };
}

async function verifyUserPasswordViaRpc(username: string, password: string): Promise<PasswordVerifyResult> {
  const env = getRuntimeEnv();
  const supabaseUrl = env.SUPABASE_URL;
  const apiKey = env.SUPABASE_ANON_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !apiKey) throw new Error('Missing auth configuration');

  const rpcUrl = new URL('/rest/v1/rpc/verify_user_password', supabaseUrl);
  const rpcResponse = await fetch(rpcUrl.toString(), {
    method: 'POST',
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ p_username: username.trim(), p_password: password }),
  });

  if (!rpcResponse.ok) {
    throw new Error(`Auth RPC failed: ${rpcResponse.status}`);
  }

  return (await rpcResponse.json()) as PasswordVerifyResult;
}

function pickString(row: Record<string, unknown> | undefined, keys: string[]): string | null {
  if (!row) return null;
  for (const key of keys) {
    const value = row[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number') return String(value);
  }
  return null;
}

async function resolveEmployeeDisplayName(username: string): Promise<string | null> {
  const env = getRuntimeEnv();
  const authUrl = env.SUPABASE_URL;
  const authKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const normalized = username.trim();
  if (!authUrl || !authKey || !normalized) return null;

  try {
    const accountRes = await fetch(
      `${authUrl}/rest/v1/akun_pengguna?username=eq.${encodeURIComponent(normalized)}&select=pegawai_id&limit=1`,
      { headers: serviceHeaders(authKey) }
    );
    if (!accountRes.ok) return null;
    const accounts = (await accountRes.json()) as Array<Record<string, unknown>>;
    const pegawaiId = pickString(accounts[0], ['pegawai_id']);
    if (!pegawaiId) return null;

    const employeeRes = await fetch(
      `${authUrl}/rest/v1/mst_pegawai?or=(nip_baru.eq.${encodeURIComponent(pegawaiId)},nip_lama.eq.${encodeURIComponent(pegawaiId)})&select=nama_pegawai&limit=1`,
      { headers: serviceHeaders(authKey) }
    );
    if (!employeeRes.ok) return null;
    const employees = (await employeeRes.json()) as Array<Record<string, unknown>>;
    return pickString(employees[0], ['nama_pegawai']);
  } catch {
    return null;
  }
}

export async function loginAction(
  username: string,
  password: string
): Promise<ApiResponse<{ user: User }>> {
  const validation = validateInput(LoginSchema, { username, password });
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  let rpcResult: PasswordVerifyResult;
  try {
    rpcResult = await verifyUserPasswordViaRpc(username, password);
  } catch {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Auth service error');
  }

  if (!rpcResult.success) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Username atau password salah');
  }

  let resolvedRole: User['role'] = 'ADMIN';
  try {
    resolvedRole = await resolvePrimaryRoleForUsername(rpcResult.username ?? username.trim());
  } catch {
    // role lookup failed — default to ADMIN
  }

  const normalizedUsername = rpcResult.username ?? username.trim();
  const employeeDisplayName = await resolveEmployeeDisplayName(normalizedUsername);
  const normalizedUser: User = {
    id: String(rpcResult.id),
    name: employeeDisplayName ?? normalizedUsername,
    username: normalizedUsername,
    role: resolvedRole,
  };

  const tokenPayload = {
    sub: normalizedUser.id,
    name: normalizedUser.name,
    username: normalizedUser.username,
    role: normalizedUser.role,
  };

  const accessToken = await signJWT(tokenPayload, ACCESS_TOKEN_EXPIRY);
  const refreshToken = await signJWT(tokenPayload, REFRESH_TOKEN_EXPIRY);

  setCookie(ACCESS_TOKEN_COOKIE, accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: 15 * 60,
  });

  setCookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: 7 * 24 * 60 * 60,
  });

  return createApiSuccess({
    user: normalizedUser,
  });
}

export async function logoutAction(): Promise<ApiResponse<null>> {
  deleteCookie(ACCESS_TOKEN_COOKIE, COOKIE_OPTIONS);
  deleteCookie(REFRESH_TOKEN_COOKIE, COOKIE_OPTIONS);
  return createApiSuccess(null);
}

export async function getSessionAction(): Promise<ApiResponse<{ user: User } | null>> {
  const accessToken = getCookie(ACCESS_TOKEN_COOKIE);

  if (!accessToken) {
    // Try refresh token
    const refreshToken = getCookie(REFRESH_TOKEN_COOKIE);
    if (!refreshToken) {
      return createApiSuccess(null);
    }

    const payload = await verifyJWT(refreshToken);
    if (!payload) {
      deleteCookie(REFRESH_TOKEN_COOKIE, COOKIE_OPTIONS);
      return createApiSuccess(null);
    }

    // Issue new access token
    const newTokenPayload = {
      sub: payload.sub,
      name: payload.name,
      username: payload.username,
      role: payload.role,
    };

    const newAccessToken = await signJWT(newTokenPayload, ACCESS_TOKEN_EXPIRY);
    setCookie(ACCESS_TOKEN_COOKIE, newAccessToken, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60,
    });

    return createApiSuccess({
      user: {
        id: payload.sub,
        name: payload.name,
        username: payload.username,
        role: payload.role,
      },
    });
  }

  const payload = await verifyJWT(accessToken);
  if (!payload) {
    deleteCookie(ACCESS_TOKEN_COOKIE, COOKIE_OPTIONS);
    return createApiSuccess(null);
  }

  return createApiSuccess({
    user: {
      id: payload.sub,
      name: payload.name,
      username: payload.username,
      role: payload.role,
    },
  });
}

/**
 * Helper to get authenticated user from cookie (for use in other server functions)
 */
export async function getAuthenticatedUser(): Promise<TokenPayload | null> {
  const accessToken = getCookie(ACCESS_TOKEN_COOKIE);
  if (!accessToken) {
    const refreshToken = getCookie(REFRESH_TOKEN_COOKIE);
    if (!refreshToken) return null;
    return verifyJWT(refreshToken);
  }
  return verifyJWT(accessToken);
}
