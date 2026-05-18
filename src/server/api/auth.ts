'use server';

import { getCookie, setCookie, deleteCookie } from 'vinxi/http';
import { eq } from 'drizzle-orm';
import { db } from '~/db/index';
import { users } from '~/db/schema';
import {
  verifyPassword,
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

export async function loginAction(
  username: string,
  password: string
): Promise<ApiResponse<{ user: User }>> {
  const validation = validateInput(LoginSchema, { username, password });
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);

  if (!user) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Username atau password salah');
  }

  const isValid = await verifyPassword(password, user.password);
  if (!isValid) {
    return createApiError(ERROR_CODES.UNAUTHORIZED, 'Username atau password salah');
  }

  const tokenPayload = {
    sub: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
  };

  const accessToken = await signJWT(tokenPayload, ACCESS_TOKEN_EXPIRY);
  const refreshToken = await signJWT(tokenPayload, REFRESH_TOKEN_EXPIRY);

  setCookie(ACCESS_TOKEN_COOKIE, accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: 15 * 60, // 15 minutes
  });

  setCookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });

  return createApiSuccess({
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
    },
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
