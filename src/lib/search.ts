import { languages } from "@/data/languages";

/** Entri index ringan: tanpa snippet kode, hanya yang dibutuhkan kartu dan pencarian. */
export interface SearchItem {
  type: "concept" | "algorithm";
  slug: string;
  title: string;
  category: string;
  description: string;
  difficulty: "beginner" | "intermediate";
  timeComplexity?: string;
  spaceComplexity?: string;
  examples: { language: string }[];
}

export type SearchType = "all" | "concepts" | "algorithms";

function languageMatches(id: string, q: string) {
  const lang = languages.find((l) => l.id === id);
  return id.includes(q) || (lang?.name.toLowerCase().includes(q) ?? false);
}

export function searchItems(
  items: SearchItem[],
  query: string,
  type: SearchType
): SearchItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (type === "concepts" && item.type !== "concept") return false;
    if (type === "algorithms" && item.type !== "algorithm") return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.slug.includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.examples.some((e) => languageMatches(e.language, q))
    );
  });
}
