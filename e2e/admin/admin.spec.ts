import { expect, test, type Page } from "@playwright/test";
import type { Db } from "../../src/lib/db/client.ts";
import { EDITOR, OWNER, PASSWORD, TEST_DB_URL, clearLoginAttempts, reset, seed } from "./db";

// Butuh Postgres (TEST_DATABASE_URL). Tanpa itu spec dilewati, jadi aman untuk mesin tanpa DB.
test.skip(!TEST_DB_URL, "TEST_DATABASE_URL is not set");
test.describe.configure({ mode: "serial" });

let db: Db;
let close: () => Promise<void>;

test.beforeAll(async () => {
  ({ db, close } = await seed());
});
test.afterAll(async () => {
  await reset(db);
  await close();
});

async function login(page: Page, email: string, password = PASSWORD) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

/** Login berhasil: tunggu redirect ke dashboard supaya navigasi berikutnya tidak berpacu dengan action. */
async function signIn(page: Page, email: string) {
  await login(page, email);
  await expect(page).toHaveURL(/\/admin$/);
}

/** Halaman publik dibangun ulang saat dikunjungi lagi, jadi ulangi sampai berubah. */
async function expectPublic(check: () => Promise<void>) {
  await expect(async () => check()).toPass({ timeout: 20_000 });
}

test.describe("login", () => {
  test("password salah ditolak dengan pesan generik, lalu rate limit per akun", async ({ page }) => {
    await clearLoginAttempts(db);
    for (let i = 0; i < 5; i++) {
      await login(page, EDITOR, "wrong password here");
      await expect(page.locator("form [role=alert]")).toHaveText("Invalid email or password.");
    }
    // Setelah 5 kegagalan, bahkan password benar ditolak sementara.
    await login(page, EDITOR);
    await expect(page.locator("form [role=alert]")).toContainText("Too many attempts");
    await expect(page).toHaveURL(/\/admin\/login/);
    await clearLoginAttempts(db);
  });

  test("login benar masuk ke dashboard lalu logout menutup sesi", async ({ page }) => {
    await signIn(page, OWNER);
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    await expect(page.getByText("Recent activity")).toBeVisible();
    // Header publik tidak ikut tampil di admin.
    await expect(page.getByRole("link", { name: "Browse Concepts" })).toHaveCount(0);

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin/content");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test.describe("owner", () => {
  test("pindah halaman panel menampilkan skeleton sampai data siap", async ({ page }) => {
    await signIn(page, OWNER);
    await page.waitForLoadState("networkidle");
    await page.route(
      (url) => url.pathname === "/admin/content" && url.searchParams.has("_rsc"),
      async (route) => {
        await new Promise((r) => setTimeout(r, 2000));
        await route.continue();
      },
    );
    await page.getByRole("link", { name: "Content", exact: true }).click();
    await expect(page.getByText("Loading page")).toBeAttached();
    await expect(page.getByRole("heading", { level: 1, name: "Content" })).toBeVisible();
    await expect(page.getByText("Loading page")).toHaveCount(0);
  });

  test("slot iklan yang diaktifkan tampil di halaman publik", async ({ page }) => {
    await signIn(page, OWNER);
    await page.goto("/admin/ads/header-banner");
    await page.getByLabel("Enabled").check();
    await page.getByRole("button", { name: "Save slot" }).click();
    await expect(page.getByText("Slot saved")).toBeVisible();

    await expectPublic(async () => {
      await page.goto("/concepts");
      await expect(page.getByText("Ad placeholder: header-banner")).toBeVisible();
    });

    // Matikan lagi, publik kembali bersih.
    await page.goto("/admin/ads/header-banner");
    await page.getByLabel("Enabled").uncheck();
    await page.getByRole("button", { name: "Save slot" }).click();
    await expect(page.getByText("Slot saved")).toBeVisible();
    await expectPublic(async () => {
      await page.goto("/concepts");
      await expect(page.getByText("Ad placeholder: header-banner")).toHaveCount(0);
    });
  });

  test("unpublish menyembunyikan item dari daftar, sitemap, search, dan membuat halamannya 404; publish memulihkan", async ({
    page,
    request,
  }) => {
    await signIn(page, OWNER);
    await page.goto("/admin/content");
    const row = page.getByTestId("content-concept-string-formatting");
    await row.getByRole("button", { name: "Unpublish String Formatting" }).click();
    await expect(row.getByText("Unpublished", { exact: true })).toBeVisible();

    await expectPublic(async () => {
      const res = await request.get("/concepts/string-formatting");
      expect(res.status()).toBe(404);
    });
    await page.goto("/concepts");
    await expect(page.locator('a[href="/concepts/string-formatting"]')).toHaveCount(0);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain("/concepts/string-formatting");
    await page.goto("/search");
    await page.getByLabel("Search", { exact: true }).fill("string formatting");
    await expect(page.locator('a[href="/concepts/string-formatting"]')).toHaveCount(0);

    await page.goto("/admin/audit");
    await expect(page.getByText("content.unpublish").first()).toBeVisible();

    await page.goto("/admin/content");
    await row.getByRole("button", { name: "Publish String Formatting" }).click();
    await expect(row.getByText("Published", { exact: true })).toBeVisible();
    await expectPublic(async () => {
      const res = await request.get("/concepts/string-formatting");
      expect(res.status()).toBe(200);
    });
  });

  test("featured tampil di beranda sesuai urutan", async ({ page }) => {
    await signIn(page, OWNER);
    await page.goto("/admin/content");
    for (const [slug, order] of [
      ["loops", "2"],
      ["variables", "1"],
    ]) {
      const row = page.getByTestId(`content-concept-${slug}`);
      await row.getByLabel("Featured", { exact: true }).check();
      await row.getByLabel("Order").fill(order);
      await row.getByRole("button", { name: /Save featured/ }).click();
      await expect(row.getByText(`Featured #${order}`)).toBeVisible();
    }
    await expectPublic(async () => {
      await page.goto("/");
      const titles = await page.getByRole("region", { name: "Featured" }).locator("a h3").allTextContents();
      expect(titles.slice(0, 2)).toEqual(["Variables", "Loops"]);
    });
  });
});

test.describe("editor", () => {
  test("tidak bisa membuka settings dan users, boleh catatan, tanpa kontrol featured", async ({ page }) => {
    await signIn(page, EDITOR);
    await expect(page.getByRole("link", { name: "Site settings" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Users" })).toHaveCount(0);

    await page.goto("/admin/settings");
    await expect(page).toHaveURL(/\/admin\?denied=1/);
    await page.goto("/admin/users");
    await expect(page).toHaveURL(/\/admin\?denied=1/);

    await page.goto("/admin/content");
    const row = page.getByTestId("content-algorithm-binary-search");
    await expect(row.getByRole("button", { name: /Save featured/ })).toHaveCount(0);
    await row.getByLabel("Internal note (admins only)").fill("cek kompleksitas");
    // Action tidak menampilkan notifikasi, jadi tunggu respons POST sebelum reload.
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/admin/content")),
      row.getByRole("button", { name: /Save note/ }).click(),
    ]);
    await page.reload();
    await expect(
      page.getByTestId("content-algorithm-binary-search").getByLabel("Internal note (admins only)"),
    ).toHaveValue("cek kompleksitas");
    // Catatan tidak pernah muncul di halaman publik.
    const res = await page.request.get("/algorithms/binary-search");
    expect(await res.text()).not.toContain("cek kompleksitas");
  });
});
