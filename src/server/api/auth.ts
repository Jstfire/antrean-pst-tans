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

function getRuntimeEnv(): Record<string, string | undefined> {
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

function canonicalEmployeeName(username: string): string | null {
  if (username.trim().toLowerCase() === 'ikhsanuddin') {
    return 'La Ode Ikhsanuddin Hamid, SST., M.Si.';
  }
  return null;
}

export async function loginAction(
  username: string,
  password: string
): Promise<ApiResponse<{ user: User }>> {
  const validation = validateInput(LoginSchema, { username, password });
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  
  // Use Supabase RPC to verify password server-side (argon2 via pgsodium)
  const env = getRuntimeEnv();
  const supabaseUrl = env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Missing auth configuration');
  }

  const rpcUrl = new URL('/rest/v1/rpc/verify_user_password', supabaseUrl);
  const rpcResponse = await fetch(rpcUrl.toString(), {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ p_username: username.trim(), p_password: password }),
  });

  if (!rpcResponse.ok) {
    return createApiError(ERROR_CODES.INTERNAL_ERROR, 'Auth service error');
  }

  const rpcResult = (await rpcResponse.json()) as { success: boolean; id?: number; username?: string; role_ids?: number[]; error?: string };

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
  const normalizedUser: User = {
    id: String(rpcResult.id),
    name: canonicalEmployeeName(normalizedUsername) ?? normalizedUsername,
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
