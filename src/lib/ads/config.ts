import { unstable_cache } from "next/cache";
import { getDb } from "../db/client.ts";
import { getAllSlots } from "./repository.ts";
import { SLOT_IDS, defaultSlot, type AdSlotConfig } from "./schema.ts";
import { DEFAULT_SETTINGS, getSettings, type SiteSettings } from "../settings.ts";

export const ADS_TAG = "ads";
export const SETTINGS_TAG = "site-settings";
const REVALIDATE_SECONDS = 300;

type Serialized = Omit<AdSlotConfig, "startsAt" | "endsAt"> & {
  startsAt: string | null;
  endsAt: string | null;
};

const loadSlots = unstable_cache(
  async (): Promise<Serialized[]> => {
    const db = getDb();
    if (!db) return SLOT_IDS.map((id) => ser(defaultSlot(id)));
    // Error sengaja dilempar supaya kegagalan DB tidak ikut ter-cache.
    return (await getAllSlots(db)).map(ser);
  },
  ["ad-slots-v1"],
  { tags: [ADS_TAG], revalidate: REVALIDATE_SECONDS },
);

const loadSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    const db = getDb();
    if (!db) return DEFAULT_SETTINGS;
    return getSettings(db);
  },
  ["site-settings-v1"],
  { tags: [SETTINGS_TAG], revalidate: REVALIDATE_SECONDS },
);

function ser(s: AdSlotConfig): Serialized {
  return { ...s, startsAt: s.startsAt?.toISOString() ?? null, endsAt: s.endsAt?.toISOString() ?? null };
}
function de(s: Serialized): AdSlotConfig {
  return { ...s, startsAt: s.startsAt ? new Date(s.startsAt) : null, endsAt: s.endsAt ? new Date(s.endsAt) : null };
}

/** Konfigurasi iklan untuk render publik. Tidak pernah melempar: DB mati = default (iklan mati). */
export async function getPublicSlots(): Promise<AdSlotConfig[]> {
  try {
    return (await loadSlots()).map(de);
  } catch {
    return SLOT_IDS.map(defaultSlot);
  }
}

export async function getPublicSettings(): Promise<SiteSettings> {
  try {
    return await loadSettings();
  } catch {
    return DEFAULT_SETTINGS;
  }
}
