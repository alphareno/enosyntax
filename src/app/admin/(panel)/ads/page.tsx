import Link from "next/link";
import { requireUser } from "@/lib/auth/dal";
import { requireDb } from "@/lib/db/client";
import { getAllSlots } from "@/lib/ads/repository";
import { SLOT_META, isSlotLive } from "@/lib/ads/schema";
import { Badge, Card, PageTitle } from "../../_components/ui";

export const metadata = { title: "Ad slots" };

export default async function AdsPage() {
  await requireUser();
  const slots = await getAllSlots(requireDb());
  const now = new Date();
  return (
    <>
      <PageTitle title="Ad slots" />
      <p className="mb-4 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
        Slots are off by default. Public pages stay static and pick up changes on their next visit after you save.
      </p>
      <div className="grid gap-3">
        {slots.map((s) => (
          <Card key={s.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link href={`/admin/ads/${s.id}`} className="font-semibold text-violet-700 hover:underline dark:text-violet-300">
                  {SLOT_META[s.id].label}
                </Link>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  <code>{s.id}</code> &middot; {s.width}x{s.height} &middot; {s.config.provider}
                </p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{SLOT_META[s.id].where}</p>
              </div>
              {isSlotLive(s, now) ? <Badge tone="green">Live</Badge> : s.enabled ? <Badge tone="amber">Scheduled</Badge> : <Badge tone="zinc">Off</Badge>}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
