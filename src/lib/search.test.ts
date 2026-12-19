import { describe, expect, it } from "vitest";
import { searchItems, type SearchItem } from "./search";

const items: SearchItem[] = [
  {
    type: "concept",
    slug: "variables",
    title: "Variables",
    category: "basics",
    description: "Named storage for values.",
    difficulty: "beginner",
    examples: [{ language: "rust" }, { language: "go" }],
  },
  {
    type: "algorithm",
    slug: "binary-search",
    title: "Binary Search",
    category: "searching",
    description: "Halve the range each step.",
    difficulty: "beginner",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    examples: [{ language: "python" }],
  },
];

describe("searchItems", () => {
  it("tanpa query mengembalikan semua item pada tipe terpilih", () => {
    expect(searchItems(items, "", "all")).toHaveLength(2);
    expect(searchItems(items, "", "concepts")).toHaveLength(1);
    expect(searchItems(items, "", "algorithms")).toHaveLength(1);
  });

  it("mencari judul, slug, dan deskripsi tanpa peduli huruf besar", () => {
    expect(searchItems(items, "BINARY", "all").map((i) => i.slug)).toEqual([
      "binary-search",
    ]);
    expect(searchItems(items, "named storage", "all")).toHaveLength(1);
  });

  it("mencari nama bahasa", () => {
    expect(searchItems(items, "rust", "all").map((i) => i.slug)).toEqual([
      "variables",
    ]);
    expect(searchItems(items, "Python", "all").map((i) => i.slug)).toEqual([
      "binary-search",
    ]);
  });

  it("kombinasi query dan tipe tanpa hasil mengembalikan array kosong", () => {
    expect(searchItems(items, "rust", "algorithms")).toEqual([]);
  });
});
