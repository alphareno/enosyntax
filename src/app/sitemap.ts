import type { MetadataRoute } from "next";
import { concepts } from "@/data/concepts";
import { algorithms } from "@/data/algorithms";
import { languages } from "@/data/languages";
import { SITE_URL } from "@/lib/site";
import { getContentState } from "@/lib/content/config";
import { visible } from "@/lib/content/state";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const state = await getContentState();
  const page = (
    path: string,
    priority: number,
    changeFrequency: "weekly" | "monthly",
  ) => ({ url: `${SITE_URL}${path}`, priority, changeFrequency });

  return [
    page("", 1, "weekly"),
    page("/concepts", 0.9, "weekly"),
    page("/algorithms", 0.9, "weekly"),
    page("/search", 0.5, "monthly"),
    ...languages.map((l) => page(`/languages/${l.id}`, 0.8, "monthly")),
    ...visible(state, "concept", concepts).map((c) => page(`/concepts/${c.slug}`, 0.8, "monthly")),
    ...visible(state, "algorithm", algorithms).map((a) => page(`/algorithms/${a.slug}`, 0.8, "monthly")),
  ];
}
