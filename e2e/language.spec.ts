import { expect, test } from "@playwright/test";

const selected = (page: import("@playwright/test").Page, name: string) =>
  expect(page.getByRole("tab", { name, exact: true })).toHaveAttribute(
    "aria-selected",
    "true"
  );

test.describe("preferensi bahasa", () => {
  test("pilih Go, pindah halaman, tetap Go", async ({ page }) => {
    await page.goto("/concepts/variables");
    await page.getByRole("tab", { name: "Go", exact: true }).click();
    await selected(page, "Go");
    await page.goto("/algorithms/binary-search");
    await selected(page, "Go");
    await page.reload();
    await selected(page, "Go");
  });

  test("?lang=go membuka tab Go", async ({ page }) => {
    await page.goto("/concepts/variables?lang=go");
    await selected(page, "Go");
    await expect(page.getByRole("tablist")).toBeVisible();
  });

  test("?lang berbahaya diabaikan", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/concepts/variables?lang=%3Cscript%3Ealert(1)%3C/script%3E");
    await selected(page, "JavaScript");
    expect(errors).toEqual([]);
  });

  test("tidak crash saat localStorage tidak tersedia", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("denied", "SecurityError");
        },
      });
    });
    await page.goto("/concepts/variables");
    await page.getByRole("tab", { name: "Go", exact: true }).click();
    await selected(page, "Go");
    expect(errors).toEqual([]);
  });

  test("tidak ada hydration error di console", async ({ page }) => {
    const messages: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") messages.push(m.text());
    });
    await page.goto("/concepts/variables?lang=go");
    await selected(page, "Go");
    expect(messages.filter((m) => /hydrat/i.test(m))).toEqual([]);
  });
});

test.describe("copy", () => {
  test("clipboard ditolak menampilkan pesan, bukan error", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: () => Promise.reject(new Error("denied")) },
        configurable: true,
      });
      document.execCommand = () => false;
    });
    await page.goto("/concepts/variables");
    await page.getByRole("button", { name: /copy/i }).click();
    await expect(page.getByRole("status")).toContainText(/couldn.t copy/i);
    expect(errors).toEqual([]);
  });
});

test.describe("a11y", () => {
  test("tombol menu mobile punya label", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  });
});
