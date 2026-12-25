import type { ReactNode } from "react";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, HardDrive } from "lucide-react";
import { clsx } from "clsx";
import enoConfused from "@/assets/eno-confused.webp";
import enoThink from "@/assets/eno-think.webp";
import { AdSlot } from "./ads/AdSlot";
import { Art, CategoryArt, DifficultyPill, GlyphTile, Pill } from "./brand";
import { LanguageTabs } from "./LanguageTabs";
import type { Algorithm, Concept } from "@/data/types";
import type { ContentType } from "@/lib/content/state";
import { highlightExamples } from "@/lib/highlight";
import { topicHref, type TopicGroup } from "@/lib/topic-meta";
import { nextTopic } from "@/lib/topics";

function Callout({
  tone,
  art,
  title,
  children,
}: {
  tone: "info" | "warn";
  art: StaticImageData;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      className={clsx(
        "flex gap-5 rounded-lg p-4 sm:p-6",
        tone === "info" ? "bg-info text-ink" : "bg-warn text-warn-ink",
      )}
    >
      <div className="min-w-0 flex-1">
        <h2 className="text-[17px] font-semibold leading-6 sm:text-xl sm:leading-7">{title}</h2>
        <div className="mt-1.5 text-[15px] leading-6 sm:mt-2 sm:text-[17px] sm:leading-7">{children}</div>
      </div>
      <Art src={art} className="hidden w-24 self-center sm:block" />
    </section>
  );
}

/** Halaman detail bersama untuk konsep dan algoritma. */
export async function TopicArticle({
  type,
  topic,
  groups,
  related,
}: {
  type: ContentType;
  topic: Concept | Algorithm;
  groups: TopicGroup[];
  related: { slug: string; title: string }[];
}) {
  const isConcept = type === "concept";
  const category = groups.find((g) => g.items.some((i) => i.slug === topic.slug));
  const next = nextTopic(groups, topic.slug);
  const examples = await highlightExamples(topic.examples);

  return (
    <>
      <nav aria-label="Breadcrumb" className="border-b border-line bg-info">
        <ol className="wrap flex flex-wrap items-center gap-x-2 py-2 text-[13px] sm:gap-x-3 sm:py-3 sm:text-[15px] font-medium text-muted">
          <li>
            <Link
              href={isConcept ? "/concepts" : "/algorithms"}
              className="text-accent underline-offset-4 hover:underline"
            >
              {isConcept ? "Concepts" : "Algorithms"}
            </Link>
          </li>
          {isConcept && category && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/concepts#${category.id}`}
                  className="text-accent underline-offset-4 hover:underline"
                >
                  {category.name}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {topic.title}
          </li>
        </ol>
      </nav>

      <div className="bg-gradient-to-b from-info to-page">
        <div className="wrap flex items-center gap-3.5 pb-5 pt-5 sm:gap-7 sm:pb-8 sm:pt-7">
          <GlyphTile slug={topic.slug} size="lg" />
          <div className="min-w-0">
            <h1 className="h-page">{topic.title}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:mt-2 sm:gap-2">
              <DifficultyPill difficulty={topic.difficulty} />
              {"timeComplexity" in topic && (
                <>
                  <Pill>
                    <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                    Time: {topic.timeComplexity}
                  </Pill>
                  <Pill>
                    <HardDrive aria-hidden="true" className="h-3.5 w-3.5" />
                    Space: {topic.spaceComplexity}
                  </Pill>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap grid items-start gap-10 pb-12 sm:gap-8 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-12">
        <article className="min-w-0 space-y-6 sm:space-y-8 sm:rounded-lg sm:bg-card sm:p-8 sm:shadow-card">
          <p className="lead">{topic.description}</p>

          <Callout tone="info" art={enoThink} title="Mental model">
            <p>{topic.mentalModel}</p>
          </Callout>

          <section>
            <h2 className="mb-2 text-lg font-semibold leading-7 sm:mb-4 sm:text-2xl sm:leading-[31.2px] text-ink">
              {isConcept ? "Syntax by language" : "Implementation by language"}
            </h2>
            <LanguageTabs examples={examples} />
          </section>

          <Callout tone="warn" art={enoConfused} title="Common mistakes">
            <ul className="list-disc space-y-1.5 pl-5">
              {topic.commonMistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </Callout>

          <AdSlot id="in-content" />

          {next && (
            <Link
              href={topicHref(type, next.slug)}
              className="group flex items-center gap-3 rounded-lg border-2 border-accent p-3 transition-colors hover:bg-tile sm:gap-4 sm:p-5"
            >
              <GlyphTile slug={next.slug} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-muted sm:text-sm">Next up</span>
                <span className="block text-base font-semibold text-ink sm:text-lg">{next.title}</span>
              </span>
              <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-accent transition-transform motion-safe:group-hover:translate-x-1" />
            </Link>
          )}
        </article>

        <aside aria-label="More topics" className="min-w-0 space-y-6 sm:space-y-8">
          {related.length > 0 && (
            <section>
              <h2 className="mb-2.5 text-lg font-semibold text-ink sm:mb-3 sm:text-xl">
                {isConcept ? "Related concepts" : "Related algorithms"}
              </h2>
              <ul className="card divide-y divide-line overflow-hidden">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={topicHref(type, r.slug)}
                      className="group flex items-center gap-3 px-3 py-2.5 text-[15px] font-medium text-ink transition-colors hover:bg-tile sm:px-4 sm:py-3 sm:text-base"
                    >
                      <GlyphTile slug={r.slug} size="sm" />
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <nav aria-label={isConcept ? "All concepts" : "All algorithms"} className="card p-3 sm:p-4">
            {groups.map((g) => (
              <div key={g.id} className="mb-5 last:mb-0">
                <p className="flex items-center gap-2.5 px-2 pb-1.5 text-[15px] font-semibold text-ink">
                  <CategoryArt id={g.id} className="w-7" />
                  {g.name}
                </p>
                <ul>
                  {g.items.map((t) => (
                    <li key={t.slug}>
                      <Link
                        href={topicHref(type, t.slug)}
                        aria-current={t.slug === topic.slug ? "page" : undefined}
                        className={clsx(
                          "block rounded-md px-2 py-1.5 text-[15px]",
                          t.slug === topic.slug
                            ? "bg-tile font-semibold text-tile-ink"
                            : "text-prose hover:bg-tile hover:text-tile-ink",
                        )}
                      >
                        {t.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="hidden lg:block">
            <AdSlot id="sidebar" />
          </div>
        </aside>
      </div>
      <div className="wrap pb-10 empty:hidden">
        <AdSlot id="footer" />
      </div>
    </>
  );
}
