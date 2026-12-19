import { describe, expect, it } from "vitest";
import { summarizeReport } from "../../src/lib/verification.ts";

describe("summarizeReport", () => {
  it("kosong rapi bila tidak ada laporan", () => {
    expect(summarizeReport(null)).toEqual({ available: false, failures: [] });
    expect(summarizeReport("x").available).toBe(false);
  });
  it("membaca bentuk ringkasan eksplisit", () => {
    const r = summarizeReport({
      generatedAt: "2030-01-01",
      summary: { total: 10, passed: 8, failed: 2, skipped: 0 },
      failures: [{ id: "loops/go", error: "exit 1" }],
    });
    expect(r).toMatchObject({ available: true, total: 10, passed: 8, failed: 2 });
    expect(r.failures[0]).toEqual({ id: "loops/go", detail: "exit 1" });
  });
  it("menurunkan hitungan dari daftar hasil", () => {
    const r = summarizeReport({
      results: [
        { id: "a", status: "pass" },
        { id: "b", status: "fail", message: "boom" },
        { id: "c", status: "skipped" },
      ],
    });
    expect(r).toMatchObject({ total: 3, failed: 1, skipped: 1, passed: 1 });
    expect(r.failures).toEqual([{ id: "b", detail: "boom" }]);
  });
});
