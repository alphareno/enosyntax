"use server";

import { updateTag } from "next/cache";
import { requireDb } from "@/lib/db/client";
import { assertSameOrigin, requestMeta, requireUser } from "@/lib/auth/dal";
import { saveSlot } from "@/lib/ads/repository";
import { ADS_TAG } from "@/lib/ads/config";
import { isSlotId, slotInputSchema } from "@/lib/ads/schema";
import type { FormState } from "./types";
import { zodErrors } from "./types";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function parseDate(v: string): Date | null | "invalid" {
  if (!v) return null;
  // datetime-local tanpa zona, dibaca sebagai UTC
  const d = new Date(`${v}Z`);
  return Number.isNaN(d.getTime()) ? "invalid" : d;
}

function parseAttrs(raw: string): { name: string; value: string }[] {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const i = l.indexOf("=");
      return i < 0 ? { name: l, value: "" } : { name: l.slice(0, i).trim(), value: l.slice(i + 1).trim() };
    });
}

export async function saveSlotAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertSameOrigin();
  const user = await requireUser();
  const id = str(formData, "id");
  if (!isSlotId(id)) return { message: "Unknown slot." };

  const provider = str(formData, "provider");
  let config: unknown;
  switch (provider) {
    case "house":
      config = {
        provider,
        title: str(formData, "house_title"),
        body: str(formData, "house_body"),
        ctaLabel: str(formData, "house_cta"),
        href: str(formData, "house_href"),
      };
      break;
    case "adsense":
      config = {
        provider,
        publisherId: str(formData, "adsense_publisher"),
        slotId: str(formData, "adsense_slot"),
      };
      break;
    case "script":
      config = {
        provider,
        src: str(formData, "script_src"),
        attrs: parseAttrs(str(formData, "script_attrs")),
      };
      break;
    default:
      config = { provider: "placeholder" };
  }

  const startsAt = parseDate(str(formData, "startsAt"));
  const endsAt = parseDate(str(formData, "endsAt"));
  if (startsAt === "invalid" || endsAt === "invalid") {
    return { errors: { schedule: "Invalid date." } };
  }

  const parsed = slotInputSchema.safeParse({
    enabled: formData.get("enabled") === "on",
    width: Number(str(formData, "width")),
    height: Number(str(formData, "height")),
    startsAt,
    endsAt,
    config,
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error.issues) };

  const { ip } = await requestMeta();
  await saveSlot(requireDb(), id, parsed.data, { id: user.userId, email: user.email }, ip);
  updateTag(ADS_TAG);
  return { ok: true, message: "Slot saved. Public pages update on their next visit." };
}
