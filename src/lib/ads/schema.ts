import { z } from "zod";
import { isAllowedScriptSrc } from "../ad-sources.ts";

export const SLOT_IDS = [
  "header-banner",
  "in-content",
  "sidebar",
  "footer",
] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export const SLOT_META: Record<
  SlotId,
  { label: string; where: string; width: number; height: number }
> = {
  "header-banner": {
    label: "Header banner",
    where: "Top of the home page and list pages, above the content.",
    width: 728,
    height: 90,
  },
  "in-content": {
    label: "In content",
    where: "Detail pages, between the code examples and common mistakes.",
    width: 336,
    height: 280,
  },
  sidebar: {
    label: "Sidebar",
    where: "Below the navigation sidebar on detail pages (desktop only).",
    width: 300,
    height: 250,
  },
  footer: {
    label: "Footer",
    where: "Bottom of content pages, above the site footer.",
    width: 728,
    height: 90,
  },
};

export const PROVIDERS = ["placeholder", "house", "adsense", "script"] as const;
export type Provider = (typeof PROVIDERS)[number];

const noControl = (s: string) => !/[\u0000-\u001f\u007f]/.test(s);
const text = (max: number, min = 0) =>
  z.string().trim().min(min).max(max).refine(noControl, "Invalid characters");

const linkHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => {
      if (v.startsWith("/") && !v.startsWith("//")) return noControl(v);
      try {
        return new URL(v).protocol === "https:";
      } catch {
        return false;
      }
    },
    "Use an https URL or a path starting with /",
  );

export const providerConfigSchema = z.discriminatedUnion("provider", [
  z.object({ provider: z.literal("placeholder") }),
  z.object({
    provider: z.literal("house"),
    title: text(80, 1),
    body: text(200),
    ctaLabel: text(30, 1),
    href: linkHref,
  }),
  z.object({
    provider: z.literal("adsense"),
    publisherId: z.string().regex(/^ca-pub-\d{10,20}$/, "Format: ca-pub-0000000000000000"),
    slotId: z.string().regex(/^\d{5,20}$/, "Digits only"),
  }),
  z.object({
    provider: z.literal("script"),
    src: z
      .string()
      .trim()
      .max(500)
      .refine((v) => isAllowedScriptSrc(v), "Script host is not in the allowlist (src/lib/ad-sources.ts)"),
    attrs: z
      .array(
        z.object({
          name: z.string().regex(/^data-[a-z0-9-]{1,40}$/, "Only data-* attributes"),
          value: text(200),
        }),
      )
      .max(8),
  }),
]);
export type ProviderConfig = z.infer<typeof providerConfigSchema>;

export const slotInputSchema = z
  .object({
    enabled: z.boolean(),
    width: z.number().int().min(1).max(1200),
    height: z.number().int().min(1).max(1200),
    startsAt: z.date().nullable(),
    endsAt: z.date().nullable(),
    config: providerConfigSchema,
  })
  .refine((v) => !v.startsAt || !v.endsAt || v.endsAt > v.startsAt, {
    message: "End must be after start",
    path: ["endsAt"],
  });
export type SlotInput = z.infer<typeof slotInputSchema>;

export type AdSlotConfig = SlotInput & { id: SlotId };

export function isSlotId(v: string): v is SlotId {
  return (SLOT_IDS as readonly string[]).includes(v);
}

export function defaultSlot(id: SlotId): AdSlotConfig {
  const m = SLOT_META[id];
  return {
    id,
    enabled: false,
    width: m.width,
    height: m.height,
    startsAt: null,
    endsAt: null,
    config: { provider: "placeholder" },
  };
}

export function isSlotLive(slot: AdSlotConfig, now: Date): boolean {
  if (!slot.enabled) return false;
  if (slot.startsAt && now < slot.startsAt) return false;
  if (slot.endsAt && now >= slot.endsAt) return false;
  return true;
}

export type RenderKind = "none" | Provider;

/**
 * Default aman: mati. Placeholder terlihat tanpa diaktifkan hanya di dev.
 * Slot nonaktif tidak pernah memuat provider apa pun.
 */
export function decideRender(
  slot: AdSlotConfig,
  now: Date,
  opts: { dev: boolean },
): RenderKind {
  if (isSlotLive(slot, now)) return slot.config.provider;
  if (opts.dev && !slot.enabled && slot.config.provider === "placeholder") {
    return "placeholder";
  }
  return "none";
}
