'use server';

import { getCookie, setCookie } from 'vinxi/http';
import { redirect } from '@solidjs/router';
import {
  verifyJWT,
  signJWT,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  COOKIE_OPTIONS,
  ACCESS_TOKEN_EXPIRY,
  type TokenPayload,
  type User,
  type Role,
} from '~/lib/auth';

function extractUserFromPayload(payload: TokenPayload): User {
  return {
    id: payload.sub,
    name: payload.name,
    username: payload.username,
    role: payload.role,
  };
}

/**
 * Get the current server session from cookies.
 * Returns the user if authenticated, null otherwise.
 */
export async function getServerSession(): Promise<User | null> {
  const accessToken = getCookie(ACCESS_TOKEN_COOKIE);
  let user: User | null = null;

  if (accessToken) {
    const payload = await verifyJWT(accessToken);
    if (payload) {
      user = extractUserFromPayload(payload);
    }
  }

  // If access token is invalid/expired, try refresh token
  if (!user) {
    const refreshToken = getCookie(REFRESH_TOKEN_COOKIE);
    if (refreshToken) {
      const payload = await verifyJWT(refreshToken);
      if (payload) {
        // Issue new access token
        const newAccessToken = await signJWT(
          {
            sub: payload.sub,
            name: payload.name,
            username: payload.username,
            role: payload.role,
          },
          ACCESS_TOKEN_EXPIRY
        );

        setCookie(ACCESS_TOKEN_COOKIE, newAccessToken, {
          ...COOKIE_OPTIONS,
          maxAge: 15 * 60, // 15 minutes
        });

        user = extractUserFromPayload(payload);
      }
    }
  }

  return user;
}

/**
 * Require authentication. Throws a redirect to / if not authenticated.
 */
export async function requireAuth(): Promise<User> {
  const user = await getServerSession();
  if (!user) {
    throw redirect('/');
  }
  return user;
}

/**
 * Require a specific role. Throws a redirect if the user doesn't have the role.
 */
export async function requireRole(role: Role): Promise<User> {
  const user = await requireAuth();
  if (user.role !== role) {
    throw redirect('/dashboard');
  }
  return user;
}
