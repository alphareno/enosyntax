"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { clsx } from "clsx";
import { Logo } from "./brand";
import { isTypingTarget } from "@/lib/dom";
import { toggleTheme } from "@/lib/theme";

const navItems = [
  { href: "/concepts", match: "/concepts", label: "Concepts" },
  { href: "/algorithms", match: "/algorithms", label: "Algorithms" },
  { href: "/#languages", match: "/languages", label: "Languages" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.defaultPrevented || isTypingTarget(e.target)) return;
      e.preventDefault();
      if (pathname === "/search") {
        document.getElementById("search-input")?.focus();
      } else {
        router.push("/search");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [pathname, router]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-card">
      <div className="wrap flex h-14 items-center gap-8 sm:h-16">
        <Link href="/" className="text-ink">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden h-full items-center gap-7 md:flex">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.match);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={clsx(
                  "flex h-full items-center border-b-[3px] pt-[3px] text-[15px] font-medium transition-colors",
                  isActive
                    ? "border-accent text-accent"
                    : "border-transparent text-muted hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-2">
          <Link
            href="/search"
            className="flex h-10 items-center gap-2 rounded-[5px] px-2.5 text-[15px] font-medium text-muted transition-colors hover:text-ink sm:border sm:border-line sm:px-3"
          >
            <Search aria-hidden="true" className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="sr-only sm:not-sr-only">Search</span>
            <kbd className="ml-6 hidden rounded border border-line px-1.5 py-0.5 font-mono text-xs sm:inline">
              /
            </kbd>
          </Link>
          <button
            type="button"
            onClick={(e) => toggleTheme(e.currentTarget)}
            aria-label="Toggle dark mode"
            className="group flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-tile hover:text-tile-ink"
          >
            <Moon
              aria-hidden="true"
              className="h-5 w-5 transition-transform motion-safe:group-hover:-rotate-12 dark:hidden"
            />
            <Sun
              aria-hidden="true"
              className="hidden h-5 w-5 transition-transform motion-safe:group-hover:rotate-45 dark:block"
            />
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="-mr-2 rounded-lg p-2 text-ink md:hidden"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile" className="wrap menu-in flex flex-col border-t border-line py-1.5 md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                "rounded-lg px-2 py-2.5 text-[15px] font-medium active:bg-tile",
                pathname.startsWith(item.match) ? "text-accent" : "text-prose",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
