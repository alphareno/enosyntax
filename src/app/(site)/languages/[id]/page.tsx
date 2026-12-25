import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import languagesArt from "@/assets/languages.webp";
import { AdSlot } from "@/components/ads/AdSlot";
import { Art, CategoryArt, GlyphTile, LanguageTile, SectionHeading } from "@/components/brand";
import { CodeBlock } from "@/components/CodeBlock";
import { getConceptBySlug } from "@/data/concepts";
import { getLanguage, languages } from "@/data/languages";
import { getContentState } from "@/lib/content/config";
import { highlight } from "@/lib/highlight";
import { topicHref } from "@/lib/topic-meta";
import { topicGroups } from "@/lib/topics";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return languages.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const language = getLanguage((await params).id);
  if (!language) return {};
  return {
    title: `${language.name} Syntax and Fundamentals`,
    description: `${language.description} Learn ${language.name} variables, loops, functions, and algorithms with examples you can copy.`,
  };
}

export default async function LanguagePage({ params }: Props) {
  const language = getLanguage((await params).id);
  if (!language) notFound();

  const state = await getContentState();
  const groups = [...topicGroups(state, "concept"), ...topicGroups(state, "algorithm")];
  const first = groups[0]?.items[0];
  const sample =
    first?.type === "concept"
      ? getConceptBySlug(first.slug)?.examples.find((e) => e.language === language.id)
      : undefined;

  return (
    <>
      <nav aria-label="Breadcrumb" className="border-b border-line bg-info">
        <ol className="wrap flex items-center gap-2 py-2 text-[13px] sm:gap-3 sm:py-3 sm:text-[15px] font-medium text-muted">
          <li>
            <Link href="/#languages" className="text-accent underline-offset-4 hover:underline">
              Languages
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {language.name}
          </li>
        </ol>
      </nav>

      <section className="bg-gradient-to-b from-info to-page">
        <div className="pattern">
          <div className="wrap grid items-center gap-7 py-7 sm:gap-10 sm:py-14 lg:grid-cols-2 lg:gap-14">
            <div className="min-w-0">
              <div className="flex items-center gap-5 sm:gap-7">
                <LanguageTile language={language} size="lg" />
                <h1 className="h-hero">{language.name}</h1>
              </div>
              <p className="lead mt-5 max-w-xl sm:mt-7 sm:text-xl">
                {language.description}
              </p>
              <dl className="mt-4 flex flex-wrap gap-x-7 gap-y-3 sm:mt-6 sm:gap-x-10 sm:gap-y-4">
                {[
                  ["First released", language.year],
                  ["Style", language.paradigm],
                  ["File extension", language.fileExtension],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted sm:text-sm">{label}</dt>
                    <dd className="text-[15px] font-semibold text-ink sm:text-lg">{value}</dd>
                  </div>
                ))}
              </dl>
              {first && (
                <Link
                  href={topicHref(first.type, first.slug, language.id)}
                  className="btn btn-primary mt-5 max-sm:w-full sm:mt-8"
                >
                  Start with {first.title}
                </Link>
              )}
            </div>
            {first && sample && (
              <div className="min-w-0">
                <p className="mb-2 text-sm font-medium text-prose sm:mb-3 sm:text-base">
                  A first look: {first.title.toLowerCase()} in {language.name}
                </p>
                <CodeBlock
                  code={sample.code}
                  tokens={await highlight(sample.code, language.id)}
                  language={language.name}
                  info={language}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="wrap py-9 sm:py-14">
        <SectionHeading title={`Everything you can learn in ${language.name}`}>
          Each link opens the topic with {language.name} already selected.
        </SectionHeading>
        <div className="mt-6 gap-6 sm:mt-10 md:columns-2 xl:columns-3">
          {groups.map((g) => (
            <section key={g.id} className="card mb-4 break-inside-avoid sm:mb-6 overflow-hidden">
              <h3 className="flex items-center gap-3 border-b border-line px-3.5 py-3 text-base font-semibold sm:px-5 sm:py-4 sm:text-xl text-ink">
                <CategoryArt id={g.id} className="w-8 sm:w-10" />
                {g.id === "algorithms" ? "Algorithms" : g.name}
              </h3>
              <ul className="py-1.5 sm:py-2">
                {g.items.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={topicHref(t.type, t.slug, language.id)}
                      className="group flex items-center gap-3 px-3.5 py-1.5 text-[15px] font-medium text-ink transition-colors hover:bg-tile sm:px-5 sm:py-2 sm:text-base"
                    >
                      <GlyphTile slug={t.slug} size="sm" />
                      {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className="bg-info">
        <div className="wrap grid items-center gap-7 py-9 sm:gap-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div>
            <SectionHeading title="Curious how others do it?">
              The ideas stay the same. Only the spelling changes.
            </SectionHeading>
            <ul className="mt-5 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">
              {languages
                .filter((l) => l.id !== language.id)
                .map((l) => (
                  <li key={l.id}>
                    <Link
                      href={`/languages/${l.id}`}
                      className="card card-link flex items-center gap-2 py-1 pl-1 pr-3 text-sm font-semibold sm:gap-2.5 sm:py-1.5 sm:pl-1.5 sm:pr-4 sm:text-base text-ink hover:text-accent"
                    >
                      <LanguageTile language={l} size="sm" />
                      {l.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
          <Art src={languagesArt} className="mx-auto w-full max-w-[160px] sm:max-w-[240px]" />
        </div>
      </section>

      <div className="wrap py-10 empty:hidden">
        <AdSlot id="footer" />
      </div>
    </>
  );
}
