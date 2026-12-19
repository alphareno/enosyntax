import type { AdSlotConfig, ProviderConfig } from "@/lib/ads/schema";
import { AdEmbed } from "./AdEmbed";

type Kind = ProviderConfig["provider"];

export function PlaceholderAd({ slot }: { slot: Pick<AdSlotConfig, "id" | "width" | "height"> }) {
  return (
    <div
      className="flex items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
      style={{ height: slot.height }}
    >
      Ad placeholder: {slot.id} ({slot.width}x{slot.height})
    </div>
  );
}

export function HouseAd({
  slot,
  config,
}: {
  slot: Pick<AdSlotConfig, "height">;
  config: Extract<ProviderConfig, { provider: "house" }>;
}) {
  const external = /^https:\/\//.test(config.href);
  return (
    <a
      href={config.href}
      rel="sponsored noopener noreferrer"
      target={external ? "_blank" : undefined}
      className="flex flex-col justify-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm hover:bg-violet-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:border-violet-900 dark:bg-violet-950/40 dark:hover:bg-violet-950/70"
      style={{ minHeight: slot.height }}
    >
      <span className="font-semibold text-zinc-900 dark:text-white">{config.title}</span>
      {config.body && (
        <span className="text-zinc-600 dark:text-zinc-400">{config.body}</span>
      )}
      <span className="font-medium text-violet-700 dark:text-violet-300">
        {config.ctaLabel} &rarr;
      </span>
    </a>
  );
}

/** Isi slot sesuai provider. Dipakai AdSlot (publik) dan preview admin. */
export function AdView({
  kind,
  slot,
  preview = false,
}: {
  kind: Kind;
  slot: AdSlotConfig;
  preview?: boolean;
}) {
  const c = slot.config;
  if (kind === "house" && c.provider === "house") return <HouseAd slot={slot} config={c} />;
  if (kind === "adsense" || kind === "script") {
    if (preview) {
      return (
        <div
          className="flex items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 text-center text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
          style={{ height: slot.height }}
        >
          Third-party embed ({kind}). Scripts are not loaded in preview.
        </div>
      );
    }
    return (
      <div style={{ height: slot.height }}>
        <AdEmbed config={c} />
      </div>
    );
  }
  return <PlaceholderAd slot={slot} />;
}
