import type { Metadata } from "next";
import { concepts } from "@/data/concepts";
import { languages } from "@/data/languages";
import { categories } from "@/data/categories";
import { ConceptCard } from "@/components/ConceptCard";
import { AdSlot } from "@/components/ads/AdSlot";
import { getContentState } from "@/lib/content/config";
import { isPublished, visible } from "@/lib/content/state";

export const metadata: Metadata = {
  title: "Concepts",
  description: `Browse all programming concepts across ${languages.length} languages.`,
};

export default async function ConceptsPage() {
  const state = await getContentState();
  const shown = visible(state, "concept", concepts);
  const nonAlgoCategories = categories.filter((c) => c.id !== "algorithms");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <AdSlot id="header-banner" className="mb-8" />
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          Concepts
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {shown.length} programming fundamentals explained with examples in
          {languages.length} languages.
        </p>
      </div>

      {nonAlgoCategories.map((cat) => (
        <section key={cat.id} id={cat.id} className="mb-12 scroll-mt-20">
          <h2 className="mb-1 text-xl font-semibold text-zinc-900 dark:text-white">
            {cat.name}
          </h2>
          <p className="mb-5 text-sm text-zinc-600 dark:text-zinc-400">
            {cat.description}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cat.concepts.map((slug) => {
              const concept = concepts.find((c) => c.slug === slug);
              if (!concept || !isPublished(state, "concept", slug)) return null;
              return <ConceptCard key={slug} concept={concept} />;
            })}
          </div>
        </section>
      ))}
      <AdSlot id="footer" className="mt-10" />
    </div>
  );
}
