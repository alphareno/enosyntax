// Buat akun admin. Password dibaca dari prompt (tersembunyi) atau env ADMIN_PASSWORD
// sementara. Tidak pernah dari argumen atau kode.
//   npm run admin:create -- --email you@example.com [--role owner|editor]
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { parseArgs } from "node:util";
import { createDb } from "../../src/lib/db/client.ts";
import { createUser } from "../../src/lib/auth/users.ts";
import { writeAudit } from "../../src/lib/audit.ts";

const { values } = parseArgs({
  options: { email: { type: "string" }, role: { type: "string", default: "owner" } },
});

function ask(question, hidden) {
  return new Promise((resolve) => {
    const out = new Writable({
      write(chunk, _enc, cb) {
        if (!hidden) process.stdout.write(chunk);
        cb();
      },
    });
    const rl = createInterface({ input: process.stdin, output: out, terminal: true });
    process.stdout.write(question);
    rl.question("", (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const url = process.env.DATABASE_MIGRATE_URL || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_MIGRATE_URL atau DATABASE_URL belum diset.");
  process.exit(1);
}

const email = values.email || (await ask("Email: ", false));
let password = process.env.ADMIN_PASSWORD;
if (!password) {
  password = await ask("Password (min 12 karakter): ", true);
  const again = await ask("Ulangi password: ", true);
  if (again !== password) {
    console.error("Password tidak sama.");
    process.exit(1);
  }
}

const { db, close } = createDb(url);
try {
  const user = await createUser(db, { email, password, role: values.role });
  await writeAudit(db, {
    actor: { id: null, email: "cli" },
    action: "user.create",
    target: user.id,
    meta: { email: user.email, role: user.role, via: "cli" },
  });
  console.log(`Akun dibuat: ${user.email} (${user.role})`);
} catch (e) {
  const msg = e instanceof Error ? e.message : String(e);
  console.error(/duplicate|unique/i.test(msg) ? "Email sudah terdaftar." : `Gagal: ${msg}`);
  process.exitCode = 1;
} finally {
  await close();
}
