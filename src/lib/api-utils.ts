// API Response types and utilities

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string; details?: Record<string, string[]> } };

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  CONFLICT: 'CONFLICT',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export function createApiSuccess<T>(data: T): ApiResponse<T> {
  return { success: true, data };
}

export function createApiError(
  code: string,
  message: string,
  details?: Record<string, string[]>
): ApiResponse<never> {
  return { success: false, error: { code, message, details } };
}

/**
 * Generate SHA-256 hash of data for change detection
 */
export async function generateHash(data: unknown): Promise<string> {
  const jsonStr = JSON.stringify(data);
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(jsonStr);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export interface HashedResponse<T> {
  data: T;
  hash: string;
  hasChanges: boolean;
}

/**
 * Create a response with hash-based change detection
 */
export async function createHashedResponse<T>(
  data: T,
  clientHash?: string
): Promise<HashedResponse<T>> {
  const hash = await generateHash(data);
  return {
    data,
    hash,
    hasChanges: !clientHash || clientHash !== hash,
  };
}
