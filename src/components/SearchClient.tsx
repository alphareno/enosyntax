"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { clsx } from "clsx";
import searchEmpty from "@/assets/search-empty.webp";
import { Art } from "@/components/brand";
import { TopicCard } from "@/components/TopicCard";
import { languages } from "@/data/languages";
import { useLangPref } from "@/lib/language-pref";
import { searchItems, type SearchItem, type SearchType } from "@/lib/search";

export function SearchClient({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<SearchType>("all");
  const [lang, setLang] = useLangPref();

  const results = useMemo(
    () => searchItems(items, query, typeFilter),
    [items, query, typeFilter]
  );
  const sections = [
    { title: "Concepts", items: results.filter((i) => i.type === "concept") },
    { title: "Algorithms", items: results.filter((i) => i.type === "algorithm") },
  ].filter((s) => s.items.length > 0);

  return (
    <>
      <div className="bg-gradient-to-b from-info to-page">
        <div className="wrap pb-5 pt-6 sm:pb-8 sm:pt-10">
          <h1 className="h-page">Search</h1>
          <p className="lead mt-1.5 sm:mt-2">
            Find any concept or algorithm by topic or language.
          </p>

          <div className="relative mt-4 sm:mt-6">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 sm:left-4 sm:h-6 sm:w-6 -translate-y-1/2 text-muted"
            />
            <input
              id="search-input"
              type="text"
              aria-label="Search"
              placeholder="Try loops, sorting, or Python"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-12 w-full rounded-lg border border-muted bg-card pl-11 pr-12 text-base text-ink shadow-card transition-shadow focus:shadow-card-hover sm:h-14 sm:pl-13 sm:text-lg placeholder:text-muted"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2.5 sm:mt-4">
            <div role="group" aria-label="Type" className="flex gap-1 rounded-lg bg-info p-1">
              {(["all", "concepts", "algorithms"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  aria-pressed={typeFilter === t}
                  className={clsx(
                    "h-9 rounded-md px-3 text-[13px] font-semibold transition-colors sm:h-10 sm:px-4 sm:text-sm",
                    typeFilter === t ? "bg-card text-ink shadow-sm" : "text-muted hover:text-ink"
                  )}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <select
                aria-label="Preferred language"
                value={lang ?? ""}
                onChange={(e) => setLang(e.target.value || null)}
                className="h-11 rounded-lg border border-muted bg-card px-3 text-base sm:h-12 font-medium text-ink"
              >
                <option value="">No preferred language</option>
                {languages.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
              <span className="text-[13px] text-muted sm:text-sm">Pages open in this language.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap pb-12">
        {sections.map((s) => (
          <section key={s.title} className="mb-8 sm:mb-10">
            <h2 className="mb-3 text-lg font-bold leading-7 text-ink sm:mb-4 sm:text-2xl sm:leading-8">
              {s.title} ({s.items.length})
            </h2>
            <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
              {s.items.map((i) => (
                <TopicCard key={i.slug} topic={{ ...i, languageCount: i.examples.length }} />
              ))}
            </div>
          </section>
        ))}

        {results.length === 0 && (
          <div className="flex flex-col items-center py-10 text-center" role="status">
            <Art src={searchEmpty} className="w-40 sm:w-56" />
            <p className="mt-5 text-lg font-semibold text-ink sm:mt-6 sm:text-2xl sm:leading-8">
              {query.trim()
                ? `No results found for \u201c${query.trim()}\u201d`
                : "No results found"}
            </p>
            <p className="lead mt-1.5">
              Try a different search term or switch the type filter.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
