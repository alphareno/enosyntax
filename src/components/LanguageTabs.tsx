"use client";

import { useEffect, useId, useRef } from "react";
import { clsx } from "clsx";
import { CodeBlock } from "./CodeBlock";
import { getLanguage } from "@/data/languages";
import { useLangPref } from "@/lib/language-pref";
import type { CodeExample } from "@/data/types";

interface LanguageTabsProps {
  examples: CodeExample[];
  defaultLanguage?: string;
}

export function LanguageTabs({ examples, defaultLanguage }: LanguageTabsProps) {
  const [pref, setPref] = useLangPref();
  const fallback = defaultLanguage || examples[0]?.language || "";
  const active =
    pref && examples.some((e) => e.language === pref) ? pref : fallback;

  const activeExample = examples.find((e) => e.language === active);
  const lang = getLanguage(active);
  const uid = useId();
  const listRef = useRef<HTMLDivElement>(null);

  // Geser hanya kontainer tab (bukan halaman) supaya tab aktif terlihat.
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !tab) return;
    const left = tab.offsetLeft;
    if (left < list.scrollLeft || left + tab.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: left - (list.clientWidth - tab.offsetWidth) / 2 });
    }
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const i = examples.findIndex((x) => x.language === active);
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? examples.length - 1
          : (i + (e.key === "ArrowRight" ? 1 : -1) + examples.length) %
            examples.length;
    setPref(examples[next].language);
    listRef.current
      ?.querySelectorAll<HTMLElement>('[role="tab"]')
      [next]?.focus();
  };

  return (
    <div className="space-y-3">
      {/* Tab bar */}
      <div
        ref={listRef}
        role="tablist"
        aria-label="Programming language"
        onKeyDown={onKeyDown}
        className="relative flex gap-1.5 overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-50 p-1.5 dark:border-zinc-700 dark:bg-zinc-900"
      >
        {examples.map((ex) => {
          const l = getLanguage(ex.language);
          const isActive = ex.language === active;
          return (
            <button
              key={ex.language}
              id={`${uid}-tab-${ex.language}`}
              role="tab"
              aria-selected={isActive}
              aria-controls={`${uid}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setPref(ex.language)}
              className={clsx(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                isActive
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
              )}
            >
              {l && (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: l.color }}
                />
              )}
              <span aria-hidden="true">{l?.shortName || ex.language}</span>
              <span className="sr-only">{l?.name || ex.language}</span>
            </button>
          );
        })}
      </div>

      {/* Code display */}
      {activeExample && (
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${active}`}
          className="space-y-3"
        >
          <CodeBlock
            code={activeExample.code}
            language={lang?.name || active}
            color={lang?.color}
          />
          {activeExample.notes && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/30 dark:bg-amber-950/30 dark:text-amber-300">
              <span className="font-semibold">Note:</span>{" "}
              {activeExample.notes}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
