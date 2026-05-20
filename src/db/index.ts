import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import * as relations from './relations';

const combinedSchema = { ...schema, ...relations };

function getDatabaseUrl(value: string | undefined, label: string): string {
  if (!value) {
    throw new Error(`Missing database connection string: ${label}`);
  }
  return value.trim();
}

function getProcessEnv(): Record<string, string | undefined> {
  // Always fetch fresh from globalThis so we don't capture dead process refs in Workers
  return typeof process !== 'undefined' && process.env ? process.env : {};
}

function createClient(databaseUrl: string) {
  // Use stateless connections with prepare:false for CF Workers isolation
  return postgres(databaseUrl, {
    prepare: false,
    ssl: 'require',
  });
}

export function getDb() {
  const env = getProcessEnv();
  const appDatabaseUrl = getDatabaseUrl(
    env.NEW_DATABASE_URL || env.DATABASE_URL,
    'NEW_DATABASE_URL'
  );
  // Always create a fresh client per call — in CF Workers, I/O objects
  // from one request handler cannot be reused in another.
  return drizzle(createClient(appDatabaseUrl), {
    schema: combinedSchema,
  });
}

export function getAuthDb() {
  const env = getProcessEnv();
  const authDatabaseUrl = getDatabaseUrl(env.DATABASE_URL, 'DATABASE_URL');
  return drizzle(createClient(authDatabaseUrl), {
    schema: combinedSchema,
  });
}

export const db = getDb();
export const appDb = db;
export const authDb = getAuthDb();

export type Database = ReturnType<typeof getDb>;
export type AppDatabase = ReturnType<typeof getDb>;
export type AuthDatabase = ReturnType<typeof getAuthDb>;
