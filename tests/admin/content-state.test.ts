import { describe, expect, it } from "vitest";
import {
  EMPTY_STATE,
  MAX_FEATURED,
  deriveState,
  isPublished,
  noteSchema,
  type ContentOverride,
} from "../../src/lib/content/state.ts";
import { snippetStatuses } from "../../src/lib/verification.ts";

const row = (o: Partial<ContentOverride> & { slug: string }): ContentOverride => ({
  type: "concept",
  published: true,
  featured: false,
  featuredOrder: null,
  note: "",
  ...o,
});

describe("deriveState", () => {
  it("tanpa baris: semua terbit, tidak ada featured", () => {
    expect(deriveState([])).toEqual(EMPTY_STATE);
    expect(isPublished(EMPTY_STATE, "concept", "variables")).toBe(true);
  });

  it("menyembunyikan item yang tidak terbit, per tipe", () => {
    const s = deriveState([row({ slug: "loops", published: false })]);
    expect(isPublished(s, "concept", "loops")).toBe(false);
    expect(isPublished(s, "algorithm", "loops")).toBe(true);
  });

  it("featured diurutkan menurut order lalu slug, dipotong MAX_FEATURED, dan item tak terbit tidak ikut", () => {
    const rows = [
      row({ slug: "c", featured: true, featuredOrder: 2 }),
      row({ slug: "a", featured: true, featuredOrder: 1 }),
      row({ slug: "z", featured: true, featuredOrder: null }),
      row({ slug: "hidden", featured: true, featuredOrder: 0, published: false }),
      ...Array.from({ length: MAX_FEATURED }, (_, i) =>
        row({ slug: `x${i}`, featured: true, featuredOrder: 10 + i }),
      ),
    ];
    const s = deriveState(rows);
    expect(s.featured.map((f) => f.slug).slice(0, 3)).toEqual(["a", "c", "x0"]);
    expect(s.featured).toHaveLength(MAX_FEATURED);
    expect(s.featured.some((f) => f.slug === "hidden")).toBe(false);
  });
});

describe("noteSchema", () => {
  it("memangkas spasi dan menolak catatan terlalu panjang", () => {
    expect(noteSchema.parse("  halo  ")).toBe("halo");
    expect(noteSchema.safeParse("x".repeat(2001)).success).toBe(false);
  });
});

describe("snippetStatuses", () => {
  it("kosong bila laporan tidak ada atau bentuk tidak dikenal", () => {
    expect(snippetStatuses(null)).toEqual({});
    expect(snippetStatuses({ foo: 1 })).toEqual({});
  });

  it("membaca bentuk snippets[] stream A", () => {
    const r = snippetStatuses({
      snippets: [
        { slug: "loops", kind: "concept", language: "python", status: "verified" },
        { slug: "loops", kind: "concept", language: "go", status: "failed" },
        { slug: "loops", kind: "concept", language: "rust", status: "excluded" },
        { slug: "sorting", kind: "algorithm", language: "go", status: "verified" },
      ],
    });
    expect(r["concept:loops"]).toEqual({ python: "pass", go: "fail", rust: "skip" });
    expect(r["algorithm:sorting"]).toEqual({ go: "pass" });
  });

  it("kegagalan menang atas lulus untuk bahasa yang sama", () => {
    const r = snippetStatuses({
      results: [
        { slug: "a", type: "concept", language: "go", status: "pass" },
        { slug: "a", type: "concept", language: "go", status: "error" },
      ],
    });
    expect(r["concept:a"].go).toBe("fail");
  });
});
