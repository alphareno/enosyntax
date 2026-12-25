"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { CategoryArt } from "./brand";
import { TopicCard } from "./TopicCard";
import type { TopicGroup } from "@/lib/topic-meta";

/** Bar filter dan daftar topik. Judul grup hanya tampil bila ada lebih dari satu grup. */
export function TopicBrowser({ groups, noun }: { groups: TopicGroup[]; noun: string }) {
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const shown = groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (t) => !q || `${t.title} ${t.description} ${g.name}`.toLowerCase().includes(q),
      ),
    }))
    .filter((g) => g.items.length > 0);
  const count = shown.reduce((n, g) => n + g.items.length, 0);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <div className="bg-card shadow-card">
        <div className="wrap flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
          <div className="relative min-w-0 flex-1 basis-64">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              aria-label={`Filter ${noun}`}
              placeholder={`Filter ${noun}...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-11 w-full rounded-lg border border-muted transition-shadow focus:shadow-card-hover sm:h-12 bg-card pl-11 pr-3 text-base text-ink placeholder:text-muted"
            />
          </div>
          <p role="status" className="text-[13px] font-semibold text-muted sm:rounded-md sm:bg-warn sm:px-4 sm:py-2.5 sm:text-sm sm:text-warn-ink">
            {count === total ? `Showing all ${total} ${noun}` : `Showing ${count} of ${total}`}
          </p>
        </div>
      </div>

      <div className="wrap py-6 sm:py-10">
        {shown.map((g) => (
          <section key={g.id} id={g.id} className="mb-9 scroll-mt-20 sm:mb-12">
            {groups.length > 1 && (
              <div className="mb-3.5 flex items-center gap-3 sm:mb-5 sm:gap-4">
                <CategoryArt id={g.id} className="w-11 sm:w-14" />
                <div>
                  <h2 className="text-lg font-bold leading-6 text-ink sm:text-2xl sm:leading-8">{g.name}</h2>
                  <p className="text-sm text-prose sm:text-base">{g.description}</p>
                </div>
              </div>
            )}
            <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
              {g.items.map((t) => (
                <TopicCard key={t.slug} topic={t} heading={groups.length > 1 ? "h3" : "h2"} />
              ))}
            </div>
          </section>
        ))}
        {count === 0 && (
          <p className="py-16 lead text-center">
            Nothing matches. Try another word.
          </p>
        )}
      </div>
    </>
  );
}
