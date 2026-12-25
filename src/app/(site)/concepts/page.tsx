import type { Metadata } from "next";
import { AdSlot } from "@/components/ads/AdSlot";
import { CategoryArt } from "@/components/brand";
import { TopicBrowser } from "@/components/TopicBrowser";
import { languages } from "@/data/languages";
import { getContentState } from "@/lib/content/config";
import { topicGroups } from "@/lib/topics";

export const metadata: Metadata = {
  title: "Concepts",
  description: `Browse all programming concepts across ${languages.length} languages.`,
};

export default async function ConceptsPage() {
  const groups = topicGroups(await getContentState(), "concept");
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <div className="wrap pt-4 empty:hidden">
        <AdSlot id="header-banner" />
      </div>
      <div className="wrap flex flex-col items-center py-6 text-center sm:py-10">
        <div className="mb-3 flex -space-x-2 sm:mb-4">
          {groups.map((g) => (
            <CategoryArt key={g.id} id={g.id} className="w-10 sm:w-14" />
          ))}
        </div>
        <h1 className="h-page">{total} concepts to master</h1>
        <p className="lead mt-1.5 max-w-2xl sm:mt-2">
          The building blocks of every program, explained in plain words with examples in{" "}
          {languages.length} languages.
        </p>
      </div>
      <TopicBrowser groups={groups} noun="concepts" />
      <div className="wrap pb-10 empty:hidden">
        <AdSlot id="footer" />
      </div>
    </>
  );
}
