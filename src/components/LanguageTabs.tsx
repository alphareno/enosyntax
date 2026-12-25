"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { clsx } from "clsx";
import { CodeBlock } from "./CodeBlock";
import { getLanguage } from "@/data/languages";
import { syncLangFromUrl, useLangPref } from "@/lib/language-pref";
import type { CodeExample } from "@/data/types";
import type { CodeToken } from "@/lib/highlight";

interface LanguageTabsProps {
  examples: (CodeExample & { tokens?: CodeToken[] })[];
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

  // Sebelum paint, supaya bahasa bawaan tidak sempat terlihat dulu.
  useLayoutEffect(syncLangFromUrl, []);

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
        className="relative flex gap-1.5 overflow-x-auto py-1 pl-0.5 pr-8 max-sm:[mask-image:linear-gradient(to_left,transparent,#000_32px)] max-sm:[scrollbar-width:none] sm:flex-wrap sm:gap-2 sm:p-1"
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
                "flex h-9 shrink-0 items-center gap-1.5 rounded-full border-2 py-1 pl-1 pr-3 text-[13px] font-semibold transition active:scale-95 sm:h-10 sm:gap-2 sm:pl-1.5 sm:pr-3.5 sm:text-sm",
                isActive
                  ? "border-accent bg-tile text-tile-ink"
                  : "border-line bg-card text-prose hover:border-accent"
              )}
            >
              {l && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white sm:h-7 sm:w-7">
                  <Image src={`/languages/${l.id}.svg`} alt="" width={18} height={18} unoptimized />
                </span>
              )}
              {l?.name || ex.language}
            </button>
          );
        })}
      </div>

      {/* Code display */}
      {activeExample && (
        <div
          role="tabpanel"
          key={active}
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${active}`}
          className="fade-in space-y-3"
        >
          <CodeBlock
            code={activeExample.code}
            tokens={activeExample.tokens}
            language={lang?.name || active}
            info={lang}
          />
          {activeExample.notes && (
            <div className="rounded-lg bg-info px-3.5 py-2.5 text-sm leading-[22px] text-ink sm:px-4 sm:py-3 sm:text-base sm:leading-7">
              <span className="font-semibold">Note:</span>{" "}
              {activeExample.notes}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
