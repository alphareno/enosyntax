import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema.ts";

export type Db = PostgresJsDatabase<typeof schema>;

export function createDb(url: string): { db: Db; close: () => Promise<void> } {
  const sql = postgres(url, {
    max: process.env.VERCEL ? 1 : 5,
    idle_timeout: 20,
    connect_timeout: 5,
    prepare: false, // aman untuk pooler (Neon, pgbouncer)
  });
  return { db: drizzle(sql, { schema }), close: () => sql.end({ timeout: 2 }) };
}

const g = globalThis as unknown as { __enosyntaxDb?: Db };

/** null bila DATABASE_URL kosong. Situs publik harus tetap jalan tanpa DB. */
export function getDb(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  g.__enosyntaxDb ??= createDb(url).db;
  return g.__enosyntaxDb;
}

export function requireDb(): Db {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is not configured");
  return db;
}
