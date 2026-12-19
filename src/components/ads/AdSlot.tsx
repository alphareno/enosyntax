import { getPublicSlots } from "@/lib/ads/config";
import { decideRender, isSlotId } from "@/lib/ads/schema";
import { AdFrame } from "./AdFrame";
import { AdView } from "./AdView";

/**
 * Slot iklan bernama. Pasang di halaman konten, bukan di layout, supaya 404 dan
 * halaman error tidak pernah memuat iklan. Tanpa DB atau tanpa konfigurasi, slot
 * mati (placeholder hanya tampil di dev).
 */
export async function AdSlot({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  if (!isSlotId(id)) return null;
  const slot = (await getPublicSlots()).find((s) => s.id === id);
  if (!slot) return null;
  const kind = decideRender(slot, new Date(), {
    dev: process.env.NODE_ENV === "development",
  });
  if (kind === "none") return null;
  return (
    <AdFrame slot={slot} className={className}>
      <AdView kind={kind} slot={slot} />
    </AdFrame>
  );
}
