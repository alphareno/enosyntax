import type { Metadata } from "next";
import { algorithms } from "@/data/algorithms";
import { languages } from "@/data/languages";
import { AlgorithmCard } from "@/components/AlgorithmCard";
import { AdSlot } from "@/components/ads/AdSlot";

export const metadata: Metadata = {
  title: `${algorithms.length} Must-Know Algorithms`,
  description: `Essential algorithms every programmer should know, with examples in ${languages.length} languages.`,
};

export default function AlgorithmsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <AdSlot id="header-banner" className="mb-8" />
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          {algorithms.length} Must-Know Algorithms
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Essential algorithms every programmer should know. Each one includes
          time/space complexity, common mistakes, and implementations in{" "}
          {languages.length} languages.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {algorithms.map((algo) => (
          <AlgorithmCard key={algo.slug} algorithm={algo} />
        ))}
      </div>
      <AdSlot id="footer" className="mt-10" />
    </div>
  );
}
