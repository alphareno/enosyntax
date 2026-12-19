import { concepts } from "@/data/concepts";
import { algorithms } from "@/data/algorithms";
import type { SearchItem } from "./search";
import { visible, type ContentState } from "./content/state";

/** Dipanggil di server (build time). Snippet kode tidak ikut ke client. */
export function buildSearchIndex(state?: ContentState): SearchItem[] {
  const pick = <T extends { slug: string }>(type: "concept" | "algorithm", items: T[]) =>
    state ? visible(state, type, items) : items;
  const toExamples = (e: { language: string }[]) =>
    e.map(({ language }) => ({ language }));
  return [
    ...pick("concept", concepts).map((c): SearchItem => ({
      type: "concept",
      slug: c.slug,
      title: c.title,
      category: c.category,
      description: c.description,
      difficulty: c.difficulty,
      examples: toExamples(c.examples),
    })),
    ...pick("algorithm", algorithms).map((a): SearchItem => ({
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
