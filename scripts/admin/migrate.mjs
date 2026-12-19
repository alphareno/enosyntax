// Jalankan migrasi Drizzle memakai DATABASE_MIGRATE_URL (role owner).
import { runMigrations } from "../../src/lib/db/migrate.ts";

const url = process.env.DATABASE_MIGRATE_URL;
if (!url) {
  console.error("DATABASE_MIGRATE_URL belum diset. Jalankan `npm run admin:env` untuk lokal.");
  process.exit(1);
}
await runMigrations(url, { appRole: process.env.APP_DB_USER || "enosyntax_app" });
console.log("Migrasi selesai.");
