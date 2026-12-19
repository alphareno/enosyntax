import { concepts } from "@/data/concepts";
import { algorithms } from "@/data/algorithms";
import type { SearchItem } from "./search";

/** Dipanggil di server (build time). Snippet kode tidak ikut ke client. */
export function buildSearchIndex(): SearchItem[] {
  const toExamples = (e: { language: string }[]) =>
    e.map(({ language }) => ({ language }));
  return [
    ...concepts.map((c): SearchItem => ({
      type: "concept",
      slug: c.slug,
      title: c.title,
      category: c.category,
      description: c.description,
      difficulty: c.difficulty,
      examples: toExamples(c.examples),
    })),
    ...algorithms.map((a): SearchItem => ({
      type: "algorithm",
      slug: a.slug,
      title: a.title,
      category: a.category,
      description: a.description,
      difficulty: a.difficulty,
      timeComplexity: a.timeComplexity,
      spaceComplexity: a.spaceComplexity,
      examples: toExamples(a.examples),
    })),
  ];
}
