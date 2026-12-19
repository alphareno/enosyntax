import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "./db/client.ts";
import { siteSettings } from "./db/schema.ts";
import { writeAudit, type AuditActor } from "./audit.ts";

const optionalHttps = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\//.test(v), "Use an https URL")
  .refine((v) => {
    if (v === "") return true;
    try {
      new URL(v);
      return true;
    } catch {
      return false;
    }
  }, "Invalid URL");

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(60),
  siteUrl: optionalHttps,
  analyticsId: z
    .string()
    .trim()
    .max(60)
    .regex(/^[A-Za-z0-9._-]*$/, "Letters, digits, dot, dash and underscore only"),
  donationUrl: optionalHttps,
  sponsorUrl: optionalHttps,
});
export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "EnoSyntax",
  siteUrl: "",
  analyticsId: "",
  donationUrl: "",
  sponsorUrl: "",
};

const KEY = "site";

export async function getSettings(db: Db): Promise<SiteSettings> {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.key, KEY)).limit(1);
  const parsed = siteSettingsSchema.safeParse({ ...DEFAULT_SETTINGS, ...(row?.value as object) });
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

export async function saveSettings(
  db: Db,
  input: SiteSettings,
  actor: AuditActor,
  ip?: string,
) {
  const value = siteSettingsSchema.parse(input);
  await db.transaction(async (tx) => {
    await tx
      .insert(siteSettings)
      .values({ key: KEY, value, updatedBy: actor.id })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, updatedAt: new Date(), updatedBy: actor.id },
      });
    await writeAudit(tx, { actor, action: "settings.update", target: KEY, ip, meta: value });
  });
}
