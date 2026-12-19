import { expect, test } from "@playwright/test";

test.describe("search", () => {
  test("mengetik nama bahasa memberi hasil", async ({ page }) => {
    await page.goto("/search");
    await page.getByLabel("Search", { exact: true }).fill("rust");
    await expect(page.getByRole("heading", { name: /^Concepts \(/ })).toBeVisible();
    await expect(page.getByText("No results found")).toHaveCount(0);
  });

  test("query yang hanya cocok di tipe lain menampilkan empty state", async ({
    page,
  }) => {
    await page.goto("/search");
    await page.getByLabel("Search", { exact: true }).fill("variables");
    await page.getByRole("button", { name: "Algorithms" }).click();
    await expect(page.getByText(/No results found/)).toBeVisible();
  });

  test("query tanpa hasil menampilkan pesan, clear mengembalikan daftar", async ({
    page,
  }) => {
    await page.goto("/search");
    await page.getByLabel("Search", { exact: true }).fill("zzzzqqq");
    await expect(page.getByText(/No results found/)).toBeVisible();
    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(page.getByRole("heading", { name: /^Concepts \(/ })).toBeVisible();
  });

  test("bahasa pilihan di search terbawa ke halaman detail", async ({ page }) => {
    await page.goto("/search");
    await page.getByLabel("Preferred language").selectOption("go");
    await page.goto("/concepts/variables");
    await expect(page.getByRole("tab", { name: "Go" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });
});

test.describe("shortcut /", () => {
  test("membuka search dengan input fokus", async ({ page }) => {
    await page.goto("/concepts");
    await page.locator("body").press("/");
    await expect(page).toHaveURL(/\/search$/);
    await expect(page.getByLabel("Search", { exact: true })).toBeFocused();
  });

  test("tidak aktif saat mengetik di input", async ({ page }) => {
    await page.goto("/search");
    const input = page.getByLabel("Search", { exact: true });
    await input.fill("a");
    await input.press("/");
    await expect(input).toHaveValue("a/");
    await expect(page).toHaveURL(/\/search$/);
  });

  test("di halaman search memfokuskan input", async ({ page }) => {
    await page.goto("/search");
    await page.getByRole("heading", { name: "Search", exact: true }).click();
    await page.keyboard.press("/");
    await expect(page.getByLabel("Search", { exact: true })).toBeFocused();
    await expect(page.getByLabel("Search", { exact: true })).toHaveValue("");
  });
});
