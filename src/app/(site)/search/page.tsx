import type { Metadata } from "next";
import { SearchClient } from "@/components/SearchClient";
import { buildSearchIndex } from "@/lib/search-index";

export const metadata: Metadata = {
  title: "Search",
};

export default function SearchPage() {
  return <SearchClient items={buildSearchIndex()} />;
}
