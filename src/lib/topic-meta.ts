import type { ContentType } from "./content/state";

// Dipakai komponen client. Jangan impor data konsep di sini, snippet kode akan ikut ke bundle.

/** Data ringan untuk kartu dan navigasi, tanpa snippet kode. */
export interface TopicSummary {
  type: ContentType;
  slug: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate";
  languageCount: number;
  timeComplexity?: string;
  spaceComplexity?: string;
}

export interface TopicGroup {
  id: string;
  name: string;
  description: string;
  items: TopicSummary[];
}

export function topicHref(type: ContentType, slug: string, lang?: string) {
  return `/${type === "concept" ? "concepts" : "algorithms"}/${slug}${lang ? `?lang=${lang}` : ""}`;
}

// Simbol pendek di tile tiap topik.
const GLYPHS: Record<string, string> = {
  variables: "x=",
  "primitive-data-types": "0.1",
  "string-formatting": '"a"',
  "arrays-lists": "[ ]",
  "maps-objects-dictionaries": "{:}",
  "if-else": "if",
  "switch-match": "==",
  loops: "for",
  "foreach-iteration": "in",
  functions: "f()",
  "return-values": "ret",
  "class-object-basics": "{ }",
  "interfaces-protocols": "<T>",
  "exceptions-error-handling": "try",
  "file-io-basics": "r/w",
  "collection-operations": "map",
  "linear-search": ">>",
  "binary-search": "1/2",
  "bubble-sort": "a<b",
  "palindrome-check": "aba",
  factorial: "n!",
  fibonacci: "1,1",
  "max-min-scan": "max",
  "duplicate-detection": "2x",
  "frequency-counting": "x:n",
  "prefix-sum": "+=",
  "two-sum": "a+b",
  "reverse-string": "cba",
  "matrix-traversal": "[[",
};

export function topicGlyph(slug: string): string {
  return GLYPHS[slug] ?? slug.slice(0, 2);
}
