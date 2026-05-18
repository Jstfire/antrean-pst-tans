import { getCookie, setCookie, deleteCookie } from 'vinxi/http';
import { db } from '~/db';
import { users } from '~/db/schema';
import { eq } from 'drizzle-orm';
import {
  signJWT,
  verifyJWT,
  verifyPassword,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  COOKIE_OPTIONS,
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_EXPIRY,
  type User,
  type Role,
  type TokenPayload,
} from '~/lib/auth';

interface LoginResult {
  success: boolean;
  user?: User;
  error?: string;
}

interface SessionResult {
  user: User | null;
  isAuthenticated: boolean;
}

/**
 * Login: validate credentials against the OLD database (READ ONLY),
 * then issue access and refresh tokens as HTTP-only cookies.
 */
export async function login(username: string, password: string): Promise<LoginResult> {
  // Query user from database
  const result = await db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  const dbUser = result[0];
  if (!dbUser) {
    return { success: false, error: 'Invalid username or password' };
  }

  // Verify password (supports both bcrypt legacy and scrypt new hashes)
  const isValid = await verifyPassword(password, dbUser.password);
  if (!isValid) {
    return { success: false, error: 'Invalid username or password' };
  }

  const user: User = {
    id: dbUser.id,
    name: dbUser.name,
    username: dbUser.username,
    role: dbUser.role as Role,
  };

  const tokenPayload = {
    sub: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
  };

  // Sign tokens
  const accessToken = await signJWT(tokenPayload, ACCESS_TOKEN_EXPIRY);
  const refreshToken = await signJWT(tokenPayload, REFRESH_TOKEN_EXPIRY);

  // Set cookies
  setCookie(ACCESS_TOKEN_COOKIE, accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: 15 * 60, // 15 minutes
  });

  setCookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });

  return { success: true, user };
}

/**
 * Logout: clear auth cookies
 */
export function logout(): void {
  deleteCookie(ACCESS_TOKEN_COOKIE, {
    ...COOKIE_OPTIONS,
  });
  deleteCookie(REFRESH_TOKEN_COOKIE, {
    ...COOKIE_OPTIONS,
  });
}

/**
 * Get current session from access token cookie
 */
export async function getSession(): Promise<SessionResult> {
  const accessToken = getCookie(ACCESS_TOKEN_COOKIE);

  if (!accessToken) {
    return { user: null, isAuthenticated: false };
  }

  const payload = await verifyJWT(accessToken);
  if (!payload) {
    return { user: null, isAuthenticated: false };
  }

  const user: User = {
    id: payload.sub,
    name: payload.name,
    username: payload.username,
    role: payload.role,
  };

  return { user, isAuthenticated: true };
}

/**
 * Refresh the access token using the refresh token cookie.
 * Returns the new session or null if refresh token is invalid.
 */
export async function refreshToken(): Promise<SessionResult> {
  const refresh = getCookie(REFRESH_TOKEN_COOKIE);

  if (!refresh) {
    return { user: null, isAuthenticated: false };
  }

  const payload = await verifyJWT(refresh);
  if (!payload) {
    // Refresh token expired or invalid, clear everything
    logout();
    return { user: null, isAuthenticated: false };
  }

  // Issue new access token
  const tokenPayload = {
    sub: payload.sub,
    name: payload.name,
    username: payload.username,
    role: payload.role,
  };

  const newAccessToken = await signJWT(tokenPayload, ACCESS_TOKEN_EXPIRY);

  setCookie(ACCESS_TOKEN_COOKIE, newAccessToken, {
    ...COOKIE_OPTIONS,
    maxAge: 15 * 60, // 15 minutes
  });

  const user: User = {
    id: payload.sub,
    name: payload.name,
    username: payload.username,
    role: payload.role,
  };

  return { user, isAuthenticated: true };
}
