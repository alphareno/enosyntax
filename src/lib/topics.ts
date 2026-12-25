import { algorithms } from "@/data/algorithms";
import { categories } from "@/data/categories";
import { concepts } from "@/data/concepts";
import type { Algorithm, Concept } from "@/data/types";
import type { TopicGroup, TopicSummary } from "./topic-meta";
import { visible, type ContentState, type ContentType } from "./content/state";

function toSummary(type: ContentType, t: Concept | Algorithm): TopicSummary {
  return {
    type,
    slug: t.slug,
    title: t.title,
    description: t.description,
    difficulty: t.difficulty,
    languageCount: t.examples.length,
    ...("timeComplexity" in t && {
      timeComplexity: t.timeComplexity,
      spaceComplexity: t.spaceComplexity,
    }),
  };
}

/** Topik yang terbit, dikelompokkan dan diurutkan menurut kategori. Kategori kosong dibuang. */
export function topicGroups(state: ContentState, type: ContentType): TopicGroup[] {
  const shown: (Concept | Algorithm)[] =
    type === "concept"
      ? visible(state, "concept", concepts)
      : visible(state, "algorithm", algorithms);
  return categories
    .filter((c) => (c.id === "algorithms") === (type === "algorithm"))
    .map(({ id, name, description, concepts: slugs }) => ({
      id,
      name,
      description,
      items: slugs.flatMap((slug) => {
        const t = shown.find((s) => s.slug === slug);
        return t ? [toSummary(type, t)] : [];
      }),
    }))
    .filter((g) => g.items.length > 0);
}

/** Topik berikutnya menurut urutan kategori, atau undefined di akhir daftar. */
export function nextTopic(groups: TopicGroup[], slug: string): TopicSummary | undefined {
  const flat = groups.flatMap((g) => g.items);
  const i = flat.findIndex((t) => t.slug === slug);
  return i < 0 ? undefined : flat[i + 1];
}
