import type { MetadataRoute } from "next";
import { concepts } from "@/data/concepts";
import { algorithms } from "@/data/algorithms";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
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
    ...concepts.map((c) => page(`/concepts/${c.slug}`, 0.8, "monthly")),
    ...algorithms.map((a) => page(`/algorithms/${a.slug}`, 0.8, "monthly")),
  ];
}
