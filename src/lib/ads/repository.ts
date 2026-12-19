import { eq } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { adSlots } from "../db/schema.ts";
import {
  SLOT_IDS,
  defaultSlot,
  providerConfigSchema,
  slotInputSchema,
  type AdSlotConfig,
  type SlotId,
  type SlotInput,
} from "./schema.ts";
import { writeAudit, type AuditActor } from "../audit.ts";

type Row = typeof adSlots.$inferSelect;

function rowToSlot(row: Row): AdSlotConfig | null {
  const id = row.id as SlotId;
  if (!SLOT_IDS.includes(id)) return null;
  const parsed = slotInputSchema.safeParse({
    enabled: row.enabled,
    width: row.width,
    height: row.height,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    config: { ...(row.config as object), provider: row.provider },
  });
  // Baris rusak jatuh ke default (iklan mati), tidak pernah merusak halaman.
  return parsed.success ? { id, ...parsed.data } : null;
}

/** Selalu mengembalikan semua slot, memakai default untuk yang belum ada. */
export async function getAllSlots(db: Db): Promise<AdSlotConfig[]> {
  const rows = await db.select().from(adSlots);
  const byId = new Map<string, AdSlotConfig>();
  for (const r of rows) {
    const s = rowToSlot(r);
    if (s) byId.set(s.id, s);
  }
  return SLOT_IDS.map((id) => byId.get(id) ?? defaultSlot(id));
}

export async function saveSlot(
  db: Db,
  id: SlotId,
  input: SlotInput,
  actor: AuditActor,
  ip?: string,
) {
  const config = providerConfigSchema.parse(input.config);
  const provider = config.provider;
  await db.transaction(async (tx) => {
    const values = {
      id,
      enabled: input.enabled,
      provider,
      width: input.width,
      height: input.height,
      config,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      updatedAt: new Date(),
      updatedBy: actor.id,
    };
    await tx.insert(adSlots).values(values).onConflictDoUpdate({
      target: adSlots.id,
      set: values,
    });
    await writeAudit(tx, {
      actor,
      action: "ads.slot.update",
      target: id,
      ip,
      meta: {
        enabled: input.enabled,
        provider,
        size: `${input.width}x${input.height}`,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
      },
    });
  });
}

export async function getSlot(db: Db, id: SlotId): Promise<AdSlotConfig> {
  const [row] = await db.select().from(adSlots).where(eq(adSlots.id, id)).limit(1);
  return (row && rowToSlot(row)) || defaultSlot(id);
}
