import Link from "next/link";
import { ChevronRight, Clock, HardDrive } from "lucide-react";
import { DifficultyPill, GlyphTile, Pill } from "./brand";
import { topicHref, type TopicSummary } from "@/lib/topic-meta";

export function TopicCard({
  topic,
  heading: Heading = "h3",
}: {
  topic: TopicSummary;
  heading?: "h2" | "h3";
}) {
  return (
    <Link
      href={topicHref(topic.type, topic.slug)}
      className="group card card-link flex items-start gap-3 p-3.5 sm:gap-6 sm:p-6"
    >
      <GlyphTile slug={topic.slug} />
      <div className="min-w-0 flex-1">
        <Heading className="text-base font-semibold leading-6 text-ink sm:text-xl sm:leading-7">{topic.title}</Heading>
        <p className="mt-0.5 line-clamp-2 text-sm leading-[21px] sm:mt-1 sm:text-[15px] sm:leading-6 text-prose">{topic.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3 sm:gap-2">
          <DifficultyPill difficulty={topic.difficulty} />
          {topic.timeComplexity ? (
            <>
              <Pill>
                <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="sr-only">Time</span> {topic.timeComplexity}
              </Pill>
              <Pill>
                <HardDrive aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="sr-only">Space</span> {topic.spaceComplexity}
              </Pill>
            </>
          ) : (
            <Pill>{topic.languageCount} languages</Pill>
          )}
        </div>
      </div>
      <ChevronRight aria-hidden="true" className="mt-5 hidden h-5 w-5 shrink-0 text-muted transition motion-safe:group-hover:translate-x-1 group-hover:text-accent sm:block" />
    </Link>
  );
}
