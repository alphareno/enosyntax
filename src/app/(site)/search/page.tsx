import type { Metadata } from "next";
import { SearchClient } from "@/components/SearchClient";
import { buildSearchIndex } from "@/lib/search-index";
import { getContentState } from "@/lib/content/config";

export const metadata: Metadata = {
  title: "Search",
};

export default async function SearchPage() {
  return <SearchClient items={buildSearchIndex(await getContentState())} />;
}
