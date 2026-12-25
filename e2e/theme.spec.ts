import { expect, test, type Page } from "@playwright/test";

const toggle = (page: Page) => page.getByRole("button", { name: "Toggle dark mode" });
const html = (page: Page) => page.locator("html");
const mainBackground = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe("tema", () => {
  // Bawaan tetap terang walau OS pengunjung gelap.
  test.use({ colorScheme: "dark" });

  test("bawaan terang, pilihan gelap bertahan setelah reload dan pindah halaman", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-theme", "light");
    const light = await mainBackground(page);

    await toggle(page).click();
    await expect(html(page)).toHaveAttribute("data-theme", "dark");
    expect(await mainBackground(page)).not.toBe(light);

    await page.reload();
    await expect(html(page)).toHaveAttribute("data-theme", "dark");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#1c1e27");
    await page.getByRole("link", { name: "Browse concepts" }).first().click();
    await expect(page).toHaveURL(/\/concepts$/);
    await expect(html(page)).toHaveAttribute("data-theme", "dark");

    await toggle(page).click();
    await expect(html(page)).toHaveAttribute("data-theme", "light");
    expect(errors).toEqual([]);
  });

  test("footer berwarna sama di kedua tema", async ({ page }) => {
    await page.goto("/");
    const color = () =>
      page.locator("footer").evaluate((e) => getComputedStyle(e).backgroundColor);
    const before = await color();
    await toggle(page).click();
    await expect(html(page)).toHaveAttribute("data-theme", "dark");
    expect(await color()).toBe(before);
  });

  test("tetap jalan tanpa localStorage", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("diblokir");
        },
      });
    });
    await page.goto("/");
    await toggle(page).click();
    await expect(html(page)).toHaveAttribute("data-theme", "dark");
  });
});

test.describe("mobile 360", () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test("tombol tema terlihat dan konten memakai hampir seluruh lebar", async ({ page }) => {
    await page.goto("/concepts/variables");
    await expect(toggle(page)).toBeVisible();
    const box = (await page.getByRole("tabpanel").boundingBox())!;
    expect(box.x).toBeLessThanOrEqual(12);
    expect(box.width).toBeGreaterThanOrEqual(336);
  });
});
