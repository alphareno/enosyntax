import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { createDb, type Db } from "../../src/lib/db/client.ts";
import { runMigrations } from "../../src/lib/db/migrate.ts";
import { createUser, findUserByEmail } from "../../src/lib/auth/users.ts";
import { attemptLogin } from "../../src/lib/auth/login.ts";
import { LIMITS } from "../../src/lib/auth/rate-limit-policy.ts";
import {
  createSession,
  getSessionUser,
  deleteSession,
  SESSION_IDLE_MS,
  SESSION_ABSOLUTE_MS,
} from "../../src/lib/auth/sessions.ts";
import { getAllSlots, saveSlot } from "../../src/lib/ads/repository.ts";
import { getSettings, saveSettings, DEFAULT_SETTINGS } from "../../src/lib/settings.ts";
import { listAudit } from "../../src/lib/audit.ts";
import { adminUsers, adminSessions, auditLogs, loginAttempts, adSlots, siteSettings } from "../../src/lib/db/schema.ts";

const url = process.env.TEST_DATABASE_URL;
const PASSWORD = "correct horse battery";

describe.skipIf(!url)("db integration", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    await runMigrations(url!);
    ({ db, close } = createDb(url!));
  });
  afterAll(async () => {
    await close?.();
  });
  beforeEach(async () => {
    await db.execute(
      sql`truncate admin_users, admin_sessions, login_attempts, ad_slots, site_settings, audit_logs restart identity cascade`,
    );
  });

  async function seedUser(email = "Owner@Example.com") {
    return createUser(db, { email, password: PASSWORD, role: "owner" });
  }

  it("menyimpan email ternormalisasi dan hash, bukan password", async () => {
    await seedUser();
    const u = await findUserByEmail(db, "owner@example.com");
    expect(u?.passwordHash.startsWith("scrypt$")).toBe(true);
    expect(u?.passwordHash).not.toContain(PASSWORD);
  });

  it("login sukses membuat sesi, hanya hash token disimpan", async () => {
    await seedUser();
    const r = await attemptLogin(db, { email: "owner@example.com", password: PASSWORD, ip: "1.1.1.1" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const rows = await db.select().from(adminSessions);
    expect(rows).toHaveLength(1);
    expect(rows[0].tokenHash).not.toBe(r.token);
    const u = await getSessionUser(db, r.token);
    expect(u?.email).toBe("owner@example.com");
    expect(await getSessionUser(db, "salah")).toBeNull();
  });

  it("login gagal memberi hasil sama untuk akun tidak ada dan password salah", async () => {
    await seedUser();
    const a = await attemptLogin(db, { email: "owner@example.com", password: "salah-salah-salah", ip: "2.2.2.2" });
    const b = await attemptLogin(db, { email: "tidak-ada@example.com", password: "salah-salah-salah", ip: "2.2.2.3" });
    expect(a).toEqual({ ok: false, reason: "invalid" });
    expect(b).toEqual({ ok: false, reason: "invalid" });
  });

  it("rate limit per akun: terkunci setelah batas, benar pun ditolak", async () => {
    await seedUser();
    for (let i = 0; i < LIMITS.account; i++) {
      const r = await attemptLogin(db, { email: "owner@example.com", password: "salah-salah-salah", ip: `3.3.3.${i}` });
      expect(r).toEqual({ ok: false, reason: "invalid" });
    }
    const locked = await attemptLogin(db, { email: "owner@example.com", password: PASSWORD, ip: "3.3.3.99" });
    expect(locked.ok).toBe(false);
    expect(!locked.ok && locked.reason).toBe("limited");
  });

  it("rate limit per IP: banyak akun berbeda dari satu IP terkunci", async () => {
    for (let i = 0; i < LIMITS.ip; i++) {
      await attemptLogin(db, { email: `u${i}@example.com`, password: "salah-salah-salah", ip: "4.4.4.4" });
    }
    const r = await attemptLogin(db, { email: "u-baru@example.com", password: "salah-salah-salah", ip: "4.4.4.4" });
    expect(!r.ok && r.reason).toBe("limited");
  });

  it("kegagalan lama di luar jendela tidak dihitung", async () => {
    await seedUser();
    for (let i = 0; i < LIMITS.account; i++) {
      await attemptLogin(db, { email: "owner@example.com", password: "salah-salah-salah", ip: `5.5.5.${i}` });
    }
    const later = new Date(Date.now() + (LIMITS.windowSeconds + 5) * 1000);
    const r = await attemptLogin(db, { email: "owner@example.com", password: PASSWORD, ip: "5.5.5.50" }, later);
    expect(r.ok).toBe(true);
  });

  it("akun nonaktif tidak bisa login dan sesinya mati", async () => {
    const user = await seedUser();
    const r = await attemptLogin(db, { email: "owner@example.com", password: PASSWORD, ip: "6.6.6.6" });
    expect(r.ok).toBe(true);
    await db.update(adminUsers).set({ disabled: true });
    if (r.ok) expect(await getSessionUser(db, r.token)).toBeNull();
    const again = await attemptLogin(db, { email: "owner@example.com", password: PASSWORD, ip: "6.6.6.7" });
    expect(again.ok).toBe(false);
    expect(user.id).toBeTruthy();
  });

  it("sesi kedaluwarsa absolut, idle, dan logout", async () => {
    const user = await seedUser();
    const t0 = new Date();
    const { token } = await createSession(db, user.id, {}, t0);
    expect(await getSessionUser(db, token, new Date(t0.getTime() + 60_000))).not.toBeNull();
    expect(await getSessionUser(db, token, new Date(t0.getTime() + SESSION_IDLE_MS + 1000))).toBeNull();

    const s2 = await createSession(db, user.id, {}, t0);
    // aktif terus tiap 90 menit, tetap mati di batas absolut
    let t = t0.getTime();
    while (t + 90 * 60_000 < t0.getTime() + SESSION_ABSOLUTE_MS) {
      t += 90 * 60_000;
      expect(await getSessionUser(db, s2.token, new Date(t))).not.toBeNull();
    }
    expect(await getSessionUser(db, s2.token, new Date(t0.getTime() + SESSION_ABSOLUTE_MS + 1000))).toBeNull();

    const s3 = await createSession(db, user.id, {});
    await deleteSession(db, s3.token);
    expect(await getSessionUser(db, s3.token)).toBeNull();
  });

  it("slot iklan: default mati, simpan, baca, dan masuk audit", async () => {
    const user = await seedUser();
    const before = await getAllSlots(db);
    expect(before).toHaveLength(4);
    expect(before.every((s) => !s.enabled)).toBe(true);

    await saveSlot(
      db,
      "footer",
      {
        enabled: true,
        width: 728,
        height: 90,
        startsAt: null,
        endsAt: null,
        config: { provider: "house", title: "Dukung EnoSyntax", body: "Traktir kopi", ctaLabel: "Donasi", href: "https://example.com/donate" },
      },
      { id: user.id, email: user.email },
      "9.9.9.9",
    );
    const after = await getAllSlots(db);
    const footer = after.find((s) => s.id === "footer")!;
    expect(footer.enabled).toBe(true);
    expect(footer.config.provider).toBe("house");

    const logs = await listAudit(db);
    expect(logs[0].action).toBe("ads.slot.update");
    expect(logs[0].actorEmail).toBe(user.email);
  });

  it("baris slot rusak jatuh ke default, tidak melempar", async () => {
    await db.insert(adSlots).values({ id: "sidebar", enabled: true, provider: "adsense", width: 300, height: 250, config: { publisherId: "<script>" } });
    const slots = await getAllSlots(db);
    const sb = slots.find((s) => s.id === "sidebar")!;
    expect(sb.enabled).toBe(false);
  });

  it("pengaturan situs: default, simpan, validasi", async () => {
    const user = await seedUser();
    expect(await getSettings(db)).toEqual(DEFAULT_SETTINGS);
    await saveSettings(db, { ...DEFAULT_SETTINGS, siteName: "EnoSyntax Dev", donationUrl: "https://example.com/d" }, { id: user.id, email: user.email });
    expect((await getSettings(db)).siteName).toBe("EnoSyntax Dev");
    await expect(
      saveSettings(db, { ...DEFAULT_SETTINGS, donationUrl: "javascript:alert(1)" }, { id: user.id, email: user.email }),
    ).rejects.toThrow();
  });

  it("audit tidak menyimpan secret", async () => {
    const user = await seedUser();
    await saveSettings(db, DEFAULT_SETTINGS, { id: user.id, email: user.email });
    const text = JSON.stringify(await db.select().from(auditLogs));
    expect(text).not.toContain("scrypt$");
    expect(text).not.toContain(PASSWORD);
    expect((await db.select().from(loginAttempts)).length).toBe(0);
    expect((await db.select().from(siteSettings)).length).toBe(1);
  });
});
