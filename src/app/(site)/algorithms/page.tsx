import type { Metadata } from "next";
import { AdSlot } from "@/components/ads/AdSlot";
import { CategoryArt } from "@/components/brand";
import { TopicBrowser } from "@/components/TopicBrowser";
import { algorithms } from "@/data/algorithms";
import { languages } from "@/data/languages";
import { getContentState } from "@/lib/content/config";
import { visible } from "@/lib/content/state";
import { topicGroups } from "@/lib/topics";

export async function generateMetadata(): Promise<Metadata> {
  const shown = visible(await getContentState(), "algorithm", algorithms);
  return {
    title: `${shown.length} Must-Know Algorithms`,
    description: `Essential algorithms every programmer should know, with examples in ${languages.length} languages.`,
  };
}

export default async function AlgorithmsPage() {
  const groups = topicGroups(await getContentState(), "algorithm");
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <div className="wrap pt-4 empty:hidden">
        <AdSlot id="header-banner" />
      </div>
      <div className="wrap flex flex-col items-center py-6 text-center sm:py-10">
        <CategoryArt id="algorithms" className="mb-3 w-12 sm:mb-4 sm:w-14" />
        <h1 className="h-page">{total} must-know algorithms</h1>
        <p className="lead mt-1.5 max-w-2xl sm:mt-2">
          Short, classic problems that show up everywhere. Each one comes with its time and space
          cost, common mistakes, and code in {languages.length} languages.
        </p>
      </div>
      <TopicBrowser groups={groups} noun="algorithms" />
      <div className="wrap pb-10 empty:hidden">
        <AdSlot id="footer" />
      </div>
    </>
  );
}
