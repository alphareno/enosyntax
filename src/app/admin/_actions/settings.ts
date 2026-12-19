"use server";

import { updateTag } from "next/cache";
import { requireDb } from "@/lib/db/client";
import { assertSameOrigin, requestMeta, requireUser } from "@/lib/auth/dal";
import { SETTINGS_TAG } from "@/lib/ads/config";
import { saveSettings, siteSettingsSchema } from "@/lib/settings";
import type { FormState } from "./types";
import { zodErrors } from "./types";

export async function saveSettingsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertSameOrigin();
  const user = await requireUser("owner");
  const parsed = siteSettingsSchema.safeParse({
    siteName: formData.get("siteName") ?? "",
    siteUrl: formData.get("siteUrl") ?? "",
    analyticsId: formData.get("analyticsId") ?? "",
    donationUrl: formData.get("donationUrl") ?? "",
    sponsorUrl: formData.get("sponsorUrl") ?? "",
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error.issues) };
  const { ip } = await requestMeta();
  await saveSettings(requireDb(), parsed.data, { id: user.userId, email: user.email }, ip);
  updateTag(SETTINGS_TAG);
  return { ok: true, message: "Settings saved." };
}
