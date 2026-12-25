import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import type { LucideIcon } from "lucide-react";
import { clsx } from "clsx";
import logo from "@/assets/logo.webp";
import algorithms from "@/assets/category-algorithms.webp";
import controlFlow from "@/assets/category-control-flow.webp";
import errorHandling from "@/assets/category-error-handling.webp";
import functions from "@/assets/category-functions.webp";
import fundamentals from "@/assets/category-fundamentals.webp";
import io from "@/assets/category-io.webp";
import oop from "@/assets/category-oop.webp";
import type { Language } from "@/data/languages";
import { topicGlyph } from "@/lib/topic-meta";

const CATEGORY_ART: Record<string, StaticImageData> = {
  algorithms,
  "control-flow": controlFlow,
  "error-handling": errorHandling,
  functions,
  fundamentals,
  io,
  oop,
};

/** Ilustrasi dekoratif. Berkas sudah disiapkan 2x ukuran tampil, jadi tidak lewat optimizer. */
export function Art({
  src,
  className,
  preload,
  onDark,
}: {
  src: StaticImageData;
  className?: string;
  preload?: boolean;
  /** Latar selalu gelap, jadi tepi putih dipakai di semua mode. */
  onDark?: boolean;
}) {
  return (
    <Image
      src={src}
      alt=""
      unoptimized
      preload={preload}
      className={clsx("h-auto", onDark ? "art-edge" : "art", className)}
    />
  );
}

export function CategoryArt({ id, className }: { id: string; className?: string }) {
  const src = CATEGORY_ART[id];
  return src ? <Art src={src} className={className} /> : null;
}

export function Logo({ onDark }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Image src={logo} alt="" unoptimized className={clsx("h-7 w-auto sm:h-8", onDark ? "art-edge" : "art")} />
      <span className="text-[19px] font-bold leading-none sm:text-[22px] tracking-tight">EnoSyntax</span>
    </span>
  );
}

const TILE_SIZES = {
  sm: { box: "h-8 w-8 rounded-lg border-[1.5px] sm:h-10 sm:w-10 sm:rounded-[10px]", img: "w-[18px] sm:w-[22px]" },
  md: { box: "h-14 w-14 rounded-xl border-2 sm:h-[72px] sm:w-[72px] sm:rounded-2xl", img: "w-8 sm:w-[42px]" },
  lg: { box: "h-[72px] w-[72px] rounded-2xl border-[3px] sm:h-28 sm:w-28 sm:rounded-3xl", img: "w-10 sm:w-16" },
};

/** Logo bahasa di kotak membulat. Ukuran md dan lg membawa label ekstensi berkas, seperti label Eno. */
export function LanguageTile({
  language,
  size = "md",
}: {
  language: Language;
  size?: keyof typeof TILE_SIZES;
}) {
  const { box, img } = TILE_SIZES[size];
  return (
    <span
      className={clsx("relative inline-flex shrink-0 items-center justify-center bg-white shadow-card", box)}
      style={{ borderColor: language.color }}
    >
      <Image src={`/languages/${language.id}.svg`} alt="" width={64} height={64} unoptimized className={clsx("h-auto", img)} />
      {size !== "sm" && (
        <span
          aria-hidden="true"
          className={clsx(
            "absolute -bottom-2 -right-2.5 rotate-3 rounded-[5px] border-[1.5px] border-navy bg-marker px-1.5 font-mono font-semibold text-navy",
            size === "lg" ? "text-xs sm:text-sm" : "text-[10px] sm:text-[11px]",
          )}
        >
          {language.fileExtension}
        </span>
      )}
    </span>
  );
}

const GLYPH_SIZES = {
  sm: "h-9 w-11 rounded-lg text-[13px] sm:h-10 sm:w-12 sm:text-sm",
  md: "h-12 w-12 rounded-[10px] text-[13px] sm:h-16 sm:w-16 sm:rounded-xl sm:text-lg",
  lg: "h-14 w-14 rounded-xl text-base sm:rounded-2xl sm:h-24 sm:w-24 sm:text-[28px]",
};

export function GlyphTile({ slug, size = "md" }: { slug: string; size?: keyof typeof GLYPH_SIZES }) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "inline-flex shrink-0 items-center justify-center whitespace-pre border-2 border-current bg-tile font-mono font-bold text-tile-ink transition-transform motion-safe:group-hover:-rotate-6",
        GLYPH_SIZES[size],
      )}
    >
      {topicGlyph(slug)}
    </span>
  );
}

/** Goresan bergelombang di bawah judul. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 68 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      className={clsx("block h-auto w-14 sm:w-[68px]", className)}
    >
      <path d="M2 6q4-7 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0" />
    </svg>
  );
}

export function SectionHeading({
  id,
  icon: Icon,
  title,
  children,
  center,
}: {
  id?: string;
  icon?: LucideIcon;
  title: ReactNode;
  children?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={clsx("flex flex-col", center ? "items-center text-center" : "items-start")}>
      {Icon && (
        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border-[2.5px] border-ink text-ink sm:mb-4 sm:h-14 sm:w-14 sm:rounded-2xl sm:border-[3px]">
          <Icon aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
        </span>
      )}
      <h2 id={id} className="h-section max-w-2xl text-balance">
        {title}
      </h2>
      <Squiggle className="mt-2.5 text-brand sm:mt-3 dark:text-accent" />
      {children && <p className="lead mt-3 max-w-2xl sm:mt-4">{children}</p>}
    </div>
  );
}

export function DifficultyPill({ difficulty }: { difficulty: "beginner" | "intermediate" }) {
  return (
    <span
      className={clsx(
        "rounded-full px-2.5 py-1 text-xs font-semibold leading-none sm:px-3 sm:text-[13px]",
        difficulty === "beginner" ? "bg-ok text-ok-ink" : "bg-warn text-warn-ink",
      )}
    >
      {difficulty === "beginner" ? "Beginner" : "Intermediate"}
    </span>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-muted sm:px-3 sm:py-[3px] sm:text-[13px]">
      {children}
    </span>
  );
}
