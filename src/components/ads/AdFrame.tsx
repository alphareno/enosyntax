import type { ReactNode } from "react";
import type { AdSlotConfig } from "@/lib/ads/schema";

/** Kotak dengan ukuran dicadangkan supaya tidak ada layout shift. */
export function AdFrame({
  slot,
  className = "",
  children,
}: {
  slot: Pick<AdSlotConfig, "id" | "width" | "height">;
  className?: string;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slot.id}
      className={`mx-auto w-full overflow-hidden ${className}`}
      style={{ maxWidth: slot.width, minHeight: slot.height }}
    >
      <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        Ad
      </p>
      {children}
    </aside>
  );
}
