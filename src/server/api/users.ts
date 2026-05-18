'use server';

import { eq } from 'drizzle-orm';
import { db } from '~/db/index';
import { users } from '~/db/schema';
import { hashPassword } from '~/lib/auth';
import { createApiSuccess, createApiError, ERROR_CODES, type ApiResponse } from '~/lib/api-utils';
import { validateInput, CreateUserSchema, UpdateUserSchema } from '~/lib/validators';
import { getAuthenticatedUser } from './auth';

type Role = 'SUPERADMIN' | 'ADMIN';

interface UserRow {
  id: string;
  username: string;
  name: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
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

  const result = await db
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users);

  return createApiSuccess(result as UserRow[]);
}

export async function createUser(data: {
  username: string;
  password: string;
  name: string;
  role: Role;
}): Promise<ApiResponse<UserRow>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const validation = validateInput(CreateUserSchema, data);
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  // Check username uniqueness
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.username, validation.data.username))
    .limit(1);

  if (existing) {
    return createApiError(ERROR_CODES.CONFLICT, 'Username sudah digunakan');
  }

  const hashedPassword = hashPassword(validation.data.password);

  const [created] = await db
    .insert(users)
    .values({
      username: validation.data.username,
      password: hashedPassword,
      name: validation.data.name,
      role: validation.data.role,
    })
    .returning({
      id: users.id,
      username: users.username,
      name: users.name,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    });

  return createApiSuccess(created as UserRow);
}

export async function updateUser(
  id: string,
  data: { name?: string; username?: string; password?: string; role?: Role }
): Promise<ApiResponse<UserRow>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const validation = validateInput(UpdateUserSchema, data);
  if (!validation.success) {
    return createApiError(ERROR_CODES.VALIDATION_ERROR, 'Input tidak valid', validation.errors);
  }

  const [existing] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!existing) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'User tidak ditemukan');
  }

  // Check username uniqueness if changing
  if (validation.data.username && validation.data.username !== existing.username) {
    const [duplicate] = await db
      .select()
      .from(users)
      .where(eq(users.username, validation.data.username))
      .limit(1);

    if (duplicate) {
      return createApiError(ERROR_CODES.CONFLICT, 'Username sudah digunakan');
    }
  }

  const updateData: Record<string, string> = {};
  if (validation.data.name !== undefined) updateData.name = validation.data.name;
  if (validation.data.username !== undefined) updateData.username = validation.data.username;
  if (validation.data.password !== undefined) updateData.password = hashPassword(validation.data.password);
  if (validation.data.role !== undefined) updateData.role = validation.data.role;

  const [updated] = await db
    .update(users)
    .set(updateData)
    .where(eq(users.id, id))
    .returning({
      id: users.id,
      username: users.username,
      name: users.name,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    });

  return createApiSuccess(updated as UserRow);
}

export async function deleteUser(id: string): Promise<ApiResponse<{ id: string }>> {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const [existing] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!existing) {
    return createApiError(ERROR_CODES.NOT_FOUND, 'User tidak ditemukan');
  }

  await db.delete(users).where(eq(users.id, id));

  return createApiSuccess({ id });
}
