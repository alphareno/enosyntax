import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";
import { requireDb } from "@/lib/db/client";
import { getSlot } from "@/lib/ads/repository";
import { SLOT_META, isSlotId } from "@/lib/ads/schema";
import { allowedScriptHosts } from "@/lib/ad-sources";
import { AdFrame } from "@/components/ads/AdFrame";
import { AdView } from "@/components/ads/AdView";
import { Card, PageTitle } from "../../../_components/ui";
import { SlotForm } from "./SlotForm";

export const metadata = { title: "Edit ad slot" };

export default async function EditSlotPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  if (!isSlotId(id)) notFound();
  const slot = await getSlot(requireDb(), id);
  return (
    <>
      <PageTitle title={SLOT_META[id].label} />
      <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">{SLOT_META[id].where}</p>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <SlotForm
            initial={{
              id: slot.id,
              enabled: slot.enabled,
              width: slot.width,
              height: slot.height,
              startsAt: slot.startsAt?.toISOString().slice(0, 16) ?? "",
              endsAt: slot.endsAt?.toISOString().slice(0, 16) ?? "",
              config: slot.config,
            }}
            allowedHosts={allowedScriptHosts()}
          />
        </Card>
        <Card title="Saved preview">
          <AdFrame slot={slot}>
            <AdView kind={slot.config.provider} slot={slot} preview />
          </AdFrame>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            Shows the saved configuration, even when the slot is off. Reserved size: {slot.width}x{slot.height}.
          </p>
        </Card>
      </div>
    </>
  );
}
