import { expect, test, type Page } from "@playwright/test";

const skeleton = (page: Page) => page.getByTestId("page-skeleton");
const bar = (page: Page) => page.getByTestId("nav-progress");

/** Tahan data halaman, seperti jaringan lambat. */
async function slow(page: Page, ms: number) {
  await page.route(
    (url) => url.searchParams.has("_rsc"),
    async (route) => {
      await new Promise((r) => setTimeout(r, ms));
      await route.continue().catch(() => {});
    },
  );
}

test("jaringan lambat: bar lalu skeleton tampil, hilang saat halaman siap", async ({ page }) => {
  await slow(page, 2500);
  await page.goto("/");
  await page.getByRole("link", { name: "Browse concepts" }).first().click();
  await expect(bar(page)).toBeVisible();
  await expect(skeleton(page)).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: /concepts to master/ })).toBeVisible({
    timeout: 15_000,
  });
  await expect(skeleton(page)).toHaveCount(0);
  await expect(bar(page)).toHaveCount(0);
});

test("batal pindah: kembali memilih halaman ini menghapus skeleton", async ({ page }) => {
  await page.goto("/concepts");
  await slow(page, 4000);
  // Tautan yang belum terlihat, jadi belum diprefetch.
  await page.locator('footer a[href="/languages/bash"]').evaluate((a: HTMLElement) => a.click());
  await expect(skeleton(page)).toBeVisible();
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Concepts" }).click();
  await expect(skeleton(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/concepts$/);
});

test("pindah hash di halaman yang sama tidak memunculkan bar", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Start with the basics" }).click();
  await expect(page).toHaveURL(/#start-here$/);
  await expect(bar(page)).toHaveCount(0);
});

test.describe("tanpa JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("isi halaman langsung terbaca, tanpa skeleton", async ({ page }) => {
    for (const path of ["/", "/concepts", "/concepts/variables", "/languages/python"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      await expect(skeleton(page)).toHaveCount(0);
    }
  });
});
