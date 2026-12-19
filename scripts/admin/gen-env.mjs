// Membuat .env.local berisi nilai acak untuk dev lokal. Tidak menimpa file yang sudah ada.
// Tidak mencetak isi file.
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const file = ".env.local";
if (existsSync(file)) {
  console.log(`${file} sudah ada, tidak diubah.`);
  process.exit(0);
}
const rnd = () => randomBytes(24).toString("hex");
const owner = "enosyntax_owner";
const ownerPw = rnd();
const app = "enosyntax_app";
const appPw = rnd();
const port = 5433;
const lines = [
  `POSTGRES_USER=${owner}`,
  `POSTGRES_PASSWORD=${ownerPw}`,
  `POSTGRES_DB=enosyntax`,
  `APP_DB_USER=${app}`,
  `APP_DB_PASSWORD=${appPw}`,
  `DATABASE_URL=postgres://${app}:${appPw}@127.0.0.1:${port}/enosyntax`,
  `DATABASE_MIGRATE_URL=postgres://${owner}:${ownerPw}@127.0.0.1:${port}/enosyntax`,
  `TEST_DATABASE_URL=postgres://${owner}:${ownerPw}@127.0.0.1:${port}/enosyntax_test`,
  "",
];
writeFileSync(file, lines.join("\n"), { mode: 0o600 });
console.log(`${file} dibuat (nilai acak, di-gitignore).`);
