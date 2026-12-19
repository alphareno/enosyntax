import Link from "next/link";
import { requireUser } from "@/lib/auth/dal";
import { requireDb } from "@/lib/db/client";
import { getAllSlots } from "@/lib/ads/repository";
import { SLOT_META, isSlotLive } from "@/lib/ads/schema";
import { readVerificationReport } from "@/lib/verification";
import { concepts, algorithms, languages } from "@/data";
import { Badge, Card, PageTitle } from "../_components/ui";

export const metadata = { title: "Overview" };

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  await requireUser();
  const { denied } = await searchParams;
  const [slots, report] = await Promise.all([getAllSlots(requireDb()), readVerificationReport()]);
  const now = new Date();
  const live = slots.filter((s) => isSlotLive(s, now)).length;

  const stats = [
    { label: "Concepts", value: concepts.length },
    { label: "Algorithms", value: algorithms.length },
    { label: "Languages", value: languages.length },
    { label: "Live ad slots", value: `${live}/${slots.length}` },
  ];

  return (
    <>
      <PageTitle title="Overview" />
      {denied && (
        <p role="alert" className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          That page requires the owner role.
        </p>
      )}
      <dl className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <dt className="text-xs text-zinc-500 dark:text-zinc-400">{s.label}</dt>
            <dd className="mt-1 text-2xl font-bold">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Ad slots">
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {slots.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2 text-sm">
                <Link href={`/admin/ads/${s.id}`} className="font-medium text-violet-700 hover:underline dark:text-violet-300">
                  {SLOT_META[s.id].label}
                </Link>
                <span className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500">{s.config.provider}</span>
                  {isSlotLive(s, now) ? <Badge tone="green">Live</Badge> : s.enabled ? <Badge tone="amber">Scheduled</Badge> : <Badge tone="zinc">Off</Badge>}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Snippet verification">
          {report.available ? (
            <p className="text-sm">
              {report.passed ?? "?"} passed, {report.failed ?? "?"} failed of {report.total ?? "?"}.{" "}
              <Link href="/admin/verification" className="text-violet-700 hover:underline dark:text-violet-300">
                Details
              </Link>
            </p>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No report yet. Run the verify script to generate one.</p>
          )}
        </Card>
      </div>
    </>
  );
}
