import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicArticle } from "@/components/TopicArticle";
import { concepts, getConceptBySlug } from "@/data/concepts";
import { getContentState } from "@/lib/content/config";
import { isPublished } from "@/lib/content/state";
import { topicGroups } from "@/lib/topics";

export function generateStaticParams() {
  return concepts.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const concept = getConceptBySlug(slug);
  if (!concept || !isPublished(await getContentState(), "concept", slug)) return {};
  return {
    title: concept.title,
    description: concept.description,
  };
}

export default async function ConceptPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const state = await getContentState();
  const concept = getConceptBySlug(slug);
  if (!concept || !isPublished(state, "concept", slug)) notFound();

  const groups = topicGroups(state, "concept");
  const related = (concept.relatedConcepts ?? []).flatMap(
    (s) => groups.flatMap((g) => g.items).find((t) => t.slug === s) ?? [],
  );

  return <TopicArticle type="concept" topic={concept} groups={groups} related={related} />;
}
