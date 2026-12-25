import type { ReactNode } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import enoWave from "@/assets/eno-wave.webp";
import { Art, Logo, Squiggle } from "./brand";
import { languages } from "@/data/languages";
import { MIRROR_URL, REPO_URL } from "@/lib/site";

const linkClass = "text-sm leading-6 sm:text-[15px] font-medium text-[#c8d5ef] underline-offset-4 hover:text-white hover:underline";

function Column({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <h3 className="text-sm sm:text-[15px] font-bold text-white">{title}</h3>
      <Squiggle className="mt-1.5 text-mint opacity-80" />
      {children}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="border-t-8 border-brand bg-gradient-to-b from-navy-soft to-navy">
        <div className="wrap flex flex-col gap-6 py-9 sm:gap-8 sm:py-12 md:flex-row md:items-center">
          <div className="flex flex-1 items-center gap-6">
            <Art src={enoWave} onDark className="hidden w-28 shrink-0 sm:block" />
            <div>
              <h2 className="text-xl font-semibold leading-7 sm:text-2xl sm:leading-8">Ready to stop forgetting the basics?</h2>
              <p className="mt-2 max-w-xl text-[15px] leading-6 text-[#dfe6f7] sm:text-lg sm:leading-7">
                Pick any concept and see it in your language, then in every other one. Free, no
                sign-up.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/concepts/variables" className="btn btn-primary">
              Start with variables
            </Link>
            <Link
              href="/concepts"
              className="btn border-white/40 text-white hover:bg-white/10"
            >
              Browse concepts
            </Link>
          </div>
        </div>
      </div>

      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/20 py-9 sm:gap-y-10 sm:py-12 lg:grid-cols-[1.4fr_0.7fr_0.7fr_2fr]">
          <div className="col-span-2 sm:col-span-1">
            <Logo onDark />
            <p className="mt-3 max-w-xs text-sm leading-6 text-[#c8d5ef]">
              Compare syntax across {languages.length} languages, learn core concepts, and master
              essential algorithms.
            </p>
          </div>

          <Column title="Learn">
            <ul className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-2.5">
              {[
                ["/concepts", "Concepts"],
                ["/algorithms", "Algorithms"],
                ["/search", "Search"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </Column>

          <Column title="Project">
            <ul className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-2.5">
              {[
                { label: "GitHub", href: REPO_URL },
                { label: "GitLab mirror", href: MIRROR_URL },
              ].map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </Column>

          <Column title="Languages" className="col-span-2 sm:col-span-1">
            <ul className="mt-3 grid grid-cols-3 gap-x-4 gap-y-1.5 sm:mt-4 sm:gap-x-6 sm:gap-y-2.5">
              {languages.map((l) => (
                <li key={l.id}>
                  <Link href={`/languages/${l.id}`} className={linkClass}>
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Column>
        </div>

        <p className="flex items-center justify-center gap-1.5 border-t border-white/20 py-5 text-[13px] text-[#c8d5ef] sm:py-6 sm:text-sm">
          Built with <Heart aria-label="love" className="h-3.5 w-3.5 fill-red-400 text-red-400" /> for
          developers everywhere
        </p>
      </div>
    </footer>
  );
}
