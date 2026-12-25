import { expect, test } from "@playwright/test";

test.describe("halaman bahasa", () => {
  test("logo di beranda membuka halaman bahasa, topik terbuka di bahasa itu", async ({ page }) => {
    await page.goto("/");
    await page.locator("#languages").getByRole("link", { name: /^Python/ }).click();
    await expect(page).toHaveURL(/\/languages\/python$/);
    await expect(page.getByRole("heading", { level: 1, name: "Python" })).toBeVisible();

    await page.getByRole("link", { name: "Binary Search" }).click();
    await expect(page.getByRole("tab", { name: "Python", exact: true })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  test("berpindah bahasa lewat halaman bahasa mengganti pilihan sebelumnya", async ({ page }) => {
    await page.goto("/languages/python");
    await page.getByRole("link", { name: "Loops", exact: true }).click();
    await expect(page.getByRole("tab", { name: "Python", exact: true })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    await page.getByRole("contentinfo").getByRole("link", { name: "Rust" }).click();
    await expect(page).toHaveURL(/\/languages\/rust$/);
    await page.getByRole("link", { name: "Loops", exact: true }).click();
    await expect(page.getByRole("tab", { name: "Rust", exact: true })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  test("bahasa tidak dikenal memberi 404", async ({ page }) => {
    expect((await page.goto("/languages/cobol"))?.status()).toBe(404);
  });
});

test.describe("filter daftar topik", () => {
  test("kata menyaring kartu", async ({ page }) => {
    await page.goto("/concepts");
    const main = page.locator("#main-content");
    await page.getByLabel("Filter concepts").fill("loop");
    await expect(main.getByRole("heading", { name: "Loops" })).toBeVisible();
    await expect(main.getByRole("heading", { name: "Variables" })).toHaveCount(0);
    await page.getByLabel("Filter concepts").fill("zzzz");
    await expect(main.getByText(/Nothing matches/)).toBeVisible();
  });
});
