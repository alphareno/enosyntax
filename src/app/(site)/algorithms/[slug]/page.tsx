import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicArticle } from "@/components/TopicArticle";
import { algorithms, getAlgorithmBySlug } from "@/data/algorithms";
import { getContentState } from "@/lib/content/config";
import { isPublished } from "@/lib/content/state";
import { topicGroups } from "@/lib/topics";

export function generateStaticParams() {
  return algorithms.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const algo = getAlgorithmBySlug(slug);
  if (!algo || !isPublished(await getContentState(), "algorithm", slug)) return {};
  return {
    title: algo.title,
    description: algo.description,
  };
}

export default async function AlgorithmPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const state = await getContentState();
  const algo = getAlgorithmBySlug(slug);
  if (!algo || !isPublished(state, "algorithm", slug)) notFound();

  const groups = topicGroups(state, "algorithm");
  const related = (algo.relatedAlgorithms ?? []).flatMap(
    (s) => groups.flatMap((g) => g.items).find((t) => t.slug === s) ?? [],
  );

  return <TopicArticle type="algorithm" topic={algo} groups={groups} related={related} />;
}
