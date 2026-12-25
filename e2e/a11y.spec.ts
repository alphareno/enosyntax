import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/concepts",
  "/concepts/variables",
  "/algorithms",
  "/algorithms/binary-search",
  "/search",
  "/languages/python",
];

for (const scheme of ["light", "dark"] as const) {
  test.describe(`axe ${scheme}`, () => {
    // Animasi masuk sesaat menurunkan kontras, jadi dimatikan selama axe berjalan.
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test.beforeEach(({ page }) =>
      page.addInitScript((s) => localStorage.setItem("enosyntax:theme", s), scheme)
    );
    for (const path of pages) {
      test(`${path} tanpa pelanggaran serious/critical`, async ({ page }) => {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        const bad = violations.filter(
          (v) => v.impact === "serious" || v.impact === "critical"
        );
        expect(
          bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)
        ).toEqual([]);
      });
    }
  });
}

test.describe("keyboard", () => {
  test("skip link fokus pertama dan melompat ke konten", async ({ page }) => {
    await page.goto("/concepts/variables");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: /skip to (main )?content/i });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeVisible();
  });

  test("satu h1 per halaman", async ({ page }) => {
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator("h1")).toHaveCount(1);
    }
  });

  test("tab bahasa: panah kiri/kanan memindah fokus dan pilihan", async ({
    page,
  }) => {
    await page.goto("/concepts/variables");
    const first = page.getByRole("tab").first();
    await first.focus();
    await page.keyboard.press("ArrowRight");
    const second = page.getByRole("tab").nth(1);
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute("aria-selected", "true");
  });
});
