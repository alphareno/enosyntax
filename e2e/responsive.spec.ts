import { expect, test, type Page } from "@playwright/test";

const tabInsideList = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const list = document.querySelector('[role="tablist"]')!;
    const tab = list.querySelector(`[role="tab"]${sel}`)!.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    return tab.left >= box.left - 1 && tab.right <= box.right + 1;
  }, selector);

const paths = [
  "/",
  "/concepts",
  "/concepts/variables",
  "/algorithms",
  "/algorithms/binary-search",
  "/search",
  "/languages/python",
  "/halaman-tidak-ada",
];

for (const width of [360, 768, 1280]) {
  test.describe(`viewport ${width}`, () => {
    test.use({ viewport: { width, height: 800 } });
    for (const path of paths) {
      test(`${path} tanpa overflow horizontal`, async ({ page }) => {
        await page.goto(path);
        const { sw, cw } = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
        }));
        expect(sw).toBeLessThanOrEqual(cw);
      });
    }
  });
}

test.describe("mobile 360", () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test("tab bahasa satu baris, scroll di dalam kontainer", async ({ page }) => {
    await page.goto("/concepts/variables");
    const list = page.getByRole("tablist");
    const tops = await page
      .getByRole("tab")
      .evaluateAll((els) => [
        ...new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))),
      ]);
    expect(tops).toHaveLength(1);
    const m = await list.evaluate((e) => ({
      sw: e.scrollWidth,
      cw: e.clientWidth,
    }));
    expect(m.sw).toBeGreaterThan(m.cw);
  });

  test("tab aktif ter-scroll ke terlihat", async ({ page }) => {
    await page.goto("/concepts/variables?lang=bash");
    await expect
      .poll(() => tabInsideList(page, '[aria-selected="true"]'))
      .toBe(true);
  });

  test("fokus keyboard menggeser tab ke terlihat", async ({ page }) => {
    await page.goto("/concepts/variables");
    await page.getByRole("tab").first().focus();
    for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => tabInsideList(page, '[aria-selected="true"]'))
      .toBe(true);
    await expect(page.getByRole("tab").nth(12)).toBeFocused();
  });

  test("code block panjang scroll di dalam blok", async ({ page }) => {
    await page.goto("/concepts/variables");
    const pre = page.locator("pre").first();
    const ov = await pre.evaluate((e) => {
      const p = e.parentElement!;
      return getComputedStyle(p).overflowX;
    });
    expect(["auto", "scroll"]).toContain(ov);
  });
});
