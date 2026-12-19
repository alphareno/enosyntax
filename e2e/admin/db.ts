import { sql } from "drizzle-orm";
import { createDb, type Db } from "../../src/lib/db/client.ts";
import { runMigrations } from "../../src/lib/db/migrate.ts";
import { createUser } from "../../src/lib/auth/users.ts";

export const TEST_DB_URL = process.env.TEST_DATABASE_URL;
export const PASSWORD = "correct horse battery staple";
export const OWNER = "owner@e2e.test";
export const EDITOR = "editor@e2e.test";

const RESET = sql`truncate admin_users, admin_sessions, login_attempts, ad_slots, site_settings, audit_logs, content_overrides restart identity cascade`;

/** Migrasi, kosongkan tabel, lalu buat satu owner dan satu editor. Hanya untuk DB uji. */
export async function seed(): Promise<{ db: Db; close: () => Promise<void> }> {
  await runMigrations(TEST_DB_URL!);
  const { db, close } = createDb(TEST_DB_URL!);
  await db.execute(RESET);
  await createUser(db, { email: OWNER, password: PASSWORD, role: "owner" });
  await createUser(db, { email: EDITOR, password: PASSWORD, role: "editor" });
  return { db, close };
}

export async function reset(db: Db) {
  await db.execute(RESET);
}

export async function clearLoginAttempts(db: Db) {
  await db.execute(sql`truncate login_attempts`);
}
