import { argon2Verify } from 'hash-wasm';
import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { scrypt } from '@noble/hashes/scrypt';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils';
import { randomBytes } from '@noble/hashes/utils';

// Types
export type Role = 'SUPERADMIN' | 'ADMIN' | 'VIEWER';

export interface User {
  id: string;
  name: string;
  username: string;
  role: Role;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface TokenPayload extends JWTPayload {
  sub: string;
  name: string;
  username: string;
  role: Role;
  iat: number;
  exp: number;
}

// Constants
function getJWTSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('Missing JWT_SECRET runtime secret');
  }
  return new TextEncoder().encode(secret);
}

export const ACCESS_TOKEN_EXPIRY = '15m';
export const REFRESH_TOKEN_EXPIRY = '7d';
export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

// Scrypt parameters (recommended for password hashing)
const SCRYPT_PARAMS = { N: 2 ** 16, r: 8, p: 1, dkLen: 32 };

/**
 * Sign a JWT with HS256 algorithm
 */
export async function signJWT(
  payload: Omit<TokenPayload, 'iat' | 'exp'>,
  expiresIn: string = ACCESS_TOKEN_EXPIRY
): Promise<string> {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getJWTSecret());

  return token;
}

/**
 * Verify a JWT token and return the payload
 */
export async function verifyJWT(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJWTSecret(), {
      algorithms: ['HS256'],
    });
    return payload as TokenPayload;
  } catch {
    return null;
  }
}

/**
 * Hash a password using scrypt from @noble/hashes
 * Format: salt$hash (both hex encoded)
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scrypt(utf8ToBytes(password), salt, SCRYPT_PARAMS);
  return `${bytesToHex(salt)}$${bytesToHex(derived)}`;
}

/**
 * Verify a password against a hash.
 * Supports both scrypt (salt$hash format) and bcrypt ($2a$/$2b$ prefix) hashes
 * for migration compatibility.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // Legacy bcrypt hashes
  if (hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$')) {
    const { compare } = await import('bcryptjs');
    return compare(password, hash);
  }

  // Legacy argon2 PHC string hashes
  if (hash.startsWith('$argon2')) {
    try {
      return await argon2Verify({
        password,
        hash,
      });
    } catch {
      return false;
    }
  }

  // Scrypt hash format: salt$hash
  const parts = hash.split('$');
  if (parts.length !== 2) {
    return false;
  }

  const [saltHex, hashHex] = parts;
  if (!saltHex || !hashHex) {
    return false;
  }

  try {
    const salt = hexToBytes(saltHex);
    const derived = scrypt(utf8ToBytes(password), salt, SCRYPT_PARAMS);
    const derivedHex = bytesToHex(derived);
    return derivedHex === hashHex;
  } catch {
    return false;
  }
}

/**
 * Cookie options for auth tokens
 */
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax' as const,
  path: '/',
};
