import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

/**
 * Jalankan migrasi (additive) lalu beri hak minimal ke role runtime.
 * `url` harus role owner. Role runtime hanya DML; audit_logs tanpa UPDATE/DELETE.
 */
export async function runMigrations(
  url: string,
  opts: { appRole?: string; folder?: string } = {},
): Promise<void> {
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  try {
    await migrate(drizzle(sql), { migrationsFolder: opts.folder ?? "drizzle" });
    const role = opts.appRole;
    if (role) {
      if (!/^[a-z_][a-z0-9_]*$/.test(role)) throw new Error("invalid app role name");
      const exists = await sql`select 1 from pg_roles where rolname = ${role}`;
      if (exists.length === 0) {
        console.warn(`Role ${role} tidak ada, grant dilewati.`);
        return;
      }
      const r = sql.unsafe(`"${role}"`);
      await sql`GRANT USAGE ON SCHEMA public TO ${r}`;
      await sql`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${r}`;
      await sql`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ${r}`;
      await sql`REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM ${r}`;
    }
  } finally {
    await sql.end({ timeout: 2 });
  }
}
