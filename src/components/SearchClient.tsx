"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { clsx } from "clsx";
import { languages } from "@/data/languages";
import { ConceptCard } from "@/components/ConceptCard";
import { AlgorithmCard } from "@/components/AlgorithmCard";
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
  const conceptResults = results.filter((i) => i.type === "concept");
  const algorithmResults = results.filter((i) => i.type === "algorithm");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          Search
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Find any concept or algorithm by topic or language.
        </p>
      </div>

      {/* Search bar */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
        <input
          id="search-input"
          type="text"
          aria-label="Search"
          placeholder="Search concepts, algorithms, or languages..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-12 pr-10 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-violet-500"
          autoFocus
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap items-center gap-4">
        {/* Type filter */}
        <div className="flex gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-900">
          {(["all", "concepts", "algorithms"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              aria-pressed={typeFilter === t}
              className={clsx(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                typeFilter === t
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                  : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
              )}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Language preference */}
        <div className="flex items-center gap-2">
          <select
            aria-label="Preferred language"
            value={lang ?? ""}
            onChange={(e) => setLang(e.target.value || null)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          >
            <option value="">No preferred language</option>
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Pages open in this language.
          </span>
        </div>
      </div>

      {/* Results */}
      {conceptResults.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">
            Concepts ({conceptResults.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {conceptResults.map((c) => (
              <ConceptCard key={c.slug} concept={c} />
            ))}
          </div>
        </section>
      )}

      {algorithmResults.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">
            Algorithms ({algorithmResults.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {algorithmResults.map((a) => (
              <AlgorithmCard
                key={a.slug}
                algorithm={{
                  ...a,
                  timeComplexity: a.timeComplexity ?? "",
                  spaceComplexity: a.spaceComplexity ?? "",
                }}
              />
            ))}
          </div>
        </section>
      )}

      {results.length === 0 && (
        <div className="py-20 text-center" role="status">
          <p className="text-lg text-zinc-500 dark:text-zinc-400">
            {query.trim()
              ? `No results found for \u201c${query.trim()}\u201d`
              : "No results found"}
          </p>
          <p className="mt-2 text-sm text-zinc-400 dark:text-zinc-500">
            Try a different search term or switch the type filter.
          </p>
        </div>
      )}
    </div>
  );
}
