import Link from "next/link";
import { ArrowRight, Columns3, Copy, Globe, Layers, Search, TriangleAlert } from "lucide-react";
import compare from "@/assets/compare.webp";
import hero from "@/assets/hero.webp";
import mentalModel from "@/assets/mental-model.webp";
import startHere from "@/assets/start-here.webp";
import { AdSlot } from "@/components/ads/AdSlot";
import { Art, CategoryArt, GlyphTile, LanguageTile, SectionHeading } from "@/components/brand";
import { CodeBlock } from "@/components/CodeBlock";
import { TopicCard } from "@/components/TopicCard";
import { getLanguage, languages } from "@/data/languages";
import { getContentState } from "@/lib/content/config";
import { highlight } from "@/lib/highlight";
import { topicHref } from "@/lib/topic-meta";
import { topicGroups } from "@/lib/topics";

// Urutan belajar untuk pemula.
const PATH = [
  { slug: "variables", why: "Store a value and give it a name." },
  { slug: "if-else", why: "Let your code make decisions." },
  { slug: "loops", why: "Repeat work without repeating yourself." },
  { slug: "functions", why: "Pack steps into something reusable." },
  { slug: "arrays-lists", why: "Keep many values together." },
];

const SAMPLES = [
  { language: "python", code: 'if age >= 18:\n    print("Welcome")\nelse:\n    print("Too young")' },
  {
    language: "javascript",
    code: 'if (age >= 18) {\n  console.log("Welcome");\n} else {\n  console.log("Too young");\n}',
  },
  {
    language: "go",
    code: 'if age >= 18 {\n    fmt.Println("Welcome")\n} else {\n    fmt.Println("Too young")\n}',
  },
];

const FEATURES = [
  {
    icon: Copy,
    title: "Copy in one click",
    desc: "Every example has a copy button, so you can try it in your own editor right away.",
  },
  {
    icon: Search,
    title: "Find it fast",
    desc: "Press / anywhere to search by topic or language. Your preferred language is remembered.",
  },
  {
    icon: TriangleAlert,
    title: "Skip the usual traps",
    desc: "Each page lists the mistakes people make most, before you make them.",
  },
];

export default async function Home() {
  const state = await getContentState();
  const concepts = topicGroups(state, "concept");
  const algorithms = topicGroups(state, "algorithm");
  const groups = [...concepts, ...algorithms];
  const all = groups.flatMap((g) => g.items);
  const count = (gs: typeof groups) => gs.reduce((n, g) => n + g.items.length, 0);
  const featured = state.featured.flatMap(
    (f) => all.find((t) => t.type === f.type && t.slug === f.slug) ?? [],
  );
  const path = PATH.flatMap((p) => {
    const topic = all.find((t) => t.type === "concept" && t.slug === p.slug);
    return topic ? [{ ...topic, why: p.why }] : [];
  });
  const samples = await Promise.all(
    SAMPLES.map(async (s) => ({ ...s, tokens: await highlight(s.code, s.language) })),
  );

  return (
    <>
      <div className="wrap pt-4 empty:hidden">
        <AdSlot id="header-banner" />
      </div>

      <section className="bg-gradient-to-b from-page to-info">
        <div className="pattern">
          <div className="wrap grid items-center gap-6 py-7 sm:gap-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_480px]">
            <div>
              <h1 className="h-hero text-balance">
                Learn it once.
                <br />
                Write it in <span className="marker">any</span> language.
              </h1>
              <p className="lead mt-3.5 max-w-2xl sm:mt-5 sm:text-xl">
                Pick a concept, understand the idea behind it, then compare how it looks in{" "}
                {languages.length} programming languages. Made for beginners and for anyone who
                keeps forgetting the basics.
              </p>
              <div className="mt-5 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:gap-4">
                <Link href="#start-here" className="btn btn-primary sm:min-h-14 sm:px-6 sm:text-lg">
                  Start with the basics
                </Link>
                <Link href="/concepts" className="btn btn-secondary sm:min-h-14 sm:px-6 sm:text-lg">
                  Browse concepts
                </Link>
              </div>
              <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 sm:mt-9 sm:gap-x-10">
                {[
                  [count(concepts), "concepts"],
                  [count(algorithms), "algorithms"],
                  [languages.length, "languages"],
                ].map(([n, label]) => (
                  <div key={label} className="flex flex-row-reverse items-baseline gap-1.5 sm:gap-2">
                    <dt className="text-sm text-prose sm:text-base">{label}</dt>
                    <dd className="font-mono text-lg font-bold sm:text-2xl text-ink">{n}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Art src={hero} preload className="mx-auto w-full max-w-[250px] sm:max-w-[400px] lg:max-w-[480px]" />
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="featured-heading" className="wrap pt-10 sm:pt-16">
          <SectionHeading id="featured-heading" title="Featured" />
          <div className="mt-6 grid gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-2">
            {featured.map((t) => (
              <TopicCard key={`${t.type}-${t.slug}`} topic={t} />
            ))}
          </div>
        </section>
      )}

      <section id="languages" className="wrap scroll-mt-16 py-10 sm:py-20">
        <SectionHeading center icon={Globe} title={`Explore ${languages.length} programming languages`}>
          Choose one to see every concept written in it.
        </SectionHeading>
        <ul className="mt-6 grid grid-cols-3 gap-y-4 sm:mt-12 sm:grid-cols-5 sm:gap-y-10">
          {languages.map((l) => (
            <li key={l.id}>
              <Link
                href={`/languages/${l.id}`}
                className="group flex flex-col items-center rounded-lg py-2 text-center sm:gap-1"
              >
                <span className="mb-2.5 transition-transform duration-200 motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:-rotate-3 sm:mb-3">
                  <LanguageTile language={l} />
                </span>
                <span className="font-mono text-sm font-bold leading-5 text-ink transition-colors group-hover:text-accent sm:leading-6 sm:text-lg">
                  {l.name}
                </span>
                <span className="text-xs text-muted sm:text-sm">since {l.year}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="start-here" className="scroll-mt-16 bg-info">
        <div className="wrap py-10 sm:py-20">
          <div className="flex flex-col items-start gap-5 sm:gap-8 md:flex-row md:items-center md:justify-between">
            <SectionHeading title="New to programming? Start here.">
              Five ideas carry you through almost every program. Take them in order.
            </SectionHeading>
            <Art src={startHere} className="mx-auto w-full max-w-[250px] sm:mx-0 sm:max-w-[360px] md:w-[400px] md:max-w-[45%]" />
          </div>
          <ol className="mt-6 grid gap-2.5 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
            {path.map((t, i) => (
              <li key={t.slug}>
                <Link
                  href={topicHref("concept", t.slug)}
                  className="group card card-link flex h-full items-center gap-3 p-3 sm:flex-wrap sm:content-start sm:justify-between sm:gap-4 sm:p-5"
                >
                  <GlyphTile slug={t.slug} size="sm" />
                  <div className="min-w-0 flex-1 sm:order-last sm:basis-full">
                    <h3 className="text-[15px] font-semibold leading-6 text-ink sm:text-lg sm:leading-7">
                      {t.title}
                    </h3>
                    <p className="text-[13px] leading-5 text-prose sm:mt-1 sm:text-[15px] sm:leading-6">
                      {t.why}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted sm:text-sm">
                    Step {i + 1}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap py-10 sm:py-20">
        <SectionHeading center icon={Layers} title="What do you want to learn?">
          Every topic explains the idea first, then shows the code.
        </SectionHeading>
        <div className="mt-6 grid gap-2.5 sm:mt-10 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => {
            const isAlgo = g.id === "algorithms";
            return (
              <Link
                key={g.id}
                href={isAlgo ? "/algorithms" : `/concepts#${g.id}`}
                className={`group card card-link flex items-center gap-3.5 p-3.5 sm:gap-5 sm:p-5 ${isAlgo ? "md:col-span-2 lg:col-span-3" : ""}`}
              >
                <CategoryArt id={g.id} className="w-12 shrink-0 transition-transform motion-safe:group-hover:scale-105 sm:w-[72px]" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold leading-6 text-ink sm:text-xl sm:leading-7">
                    {isAlgo ? "Must-know algorithms" : g.name}
                  </h3>
                  <p className="text-sm leading-[21px] text-prose sm:text-[15px] sm:leading-6">{g.description}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-accent sm:mt-1 sm:text-[15px]">
                    {g.items.length} {g.items.length === 1 ? "topic" : "topics"}
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1"
                    />
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-line bg-gradient-to-b from-card to-page">
        <div className="wrap py-10 sm:py-20">
          <div className="grid items-center gap-5 sm:gap-8 lg:grid-cols-[480px_minmax(0,1fr)] lg:gap-16">
            <Art src={compare} className="mx-auto w-full max-w-[260px] sm:mx-0 sm:max-w-[480px]" />
            <SectionHeading icon={Columns3} title="Same logic, different spelling">
              These three snippets do exactly the same thing. Once you see the shared idea, a new
              language stops feeling new.
            </SectionHeading>
          </div>
          <div className="mt-6 grid items-start gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-3">
            {samples.map((s) => {
              const info = getLanguage(s.language)!;
              return (
                <CodeBlock key={s.language} code={s.code} tokens={s.tokens} language={info.name} info={info} />
              );
            })}
          </div>
          <div className="mt-9 grid gap-5 sm:mt-14 sm:gap-8 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-3.5 md:block">
                <f.icon aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-accent sm:h-8 sm:w-8" />
                <div>
                  <h3 className="text-base font-semibold leading-6 text-ink sm:text-xl sm:leading-7 md:mt-3">
                    {f.title}
                  </h3>
                  <p className="mt-0.5 text-sm leading-[22px] text-prose sm:mt-1 sm:text-base sm:leading-7">
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap grid items-center gap-6 py-10 sm:gap-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
        <div>
          <SectionHeading title="Understand the idea before the code">
            Every page opens with a mental model: a picture from everyday life that explains what
            the code is really doing.
          </SectionHeading>
          <blockquote className="mt-5 max-w-2xl rounded-lg border-l-4 border-brand bg-info p-4 text-[15px] leading-6 text-ink sm:mt-6 sm:p-6 sm:text-lg sm:leading-8">
            Think of a variable as a labeled box. The label is the variable name, and the box holds
            whatever value you put inside.
          </blockquote>
          <Link
            href="/concepts"
            className="group mt-4 inline-flex items-center gap-2 text-[15px] font-semibold sm:mt-6 sm:text-lg text-accent underline-offset-4 hover:underline"
          >
            See all concepts
            <ArrowRight
              aria-hidden="true"
              className="h-5 w-5 transition-transform motion-safe:group-hover:translate-x-1"
            />
          </Link>
        </div>
        <Art src={mentalModel} className="mx-auto w-full max-w-[180px] sm:max-w-[280px]" />
      </section>

      <div className="wrap pb-10 empty:hidden">
        <AdSlot id="footer" />
      </div>
    </>
  );
}
