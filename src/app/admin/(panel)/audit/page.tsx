import { requireUser } from "@/lib/auth/dal";
import { requireDb } from "@/lib/db/client";
import { listAudit } from "@/lib/audit";
import { Card, PageTitle } from "../../_components/ui";

export const metadata = { title: "Audit log" };

export default async function AuditPage() {
  await requireUser();
  const rows = await listAudit(requireDb(), 200);
  return (
    <>
      <PageTitle title="Audit log" />
      <Card>
        {rows.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No entries yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Latest 200 admin actions</caption>
              <thead className="text-xs text-zinc-500 dark:text-zinc-400">
                <tr>
                  <th scope="col" className="py-2 pr-3">When (UTC)</th>
                  <th scope="col" className="py-2 pr-3">Who</th>
                  <th scope="col" className="py-2 pr-3">Action</th>
                  <th scope="col" className="py-2 pr-3">Target</th>
                  <th scope="col" className="py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {rows.map((r) => (
                  <tr key={r.id} className="align-top">
                    <td className="py-2 pr-3 whitespace-nowrap">{r.createdAt.toISOString().replace("T", " ").slice(0, 19)}</td>
                    <td className="py-2 pr-3">{r.actorEmail ?? "-"}</td>
                    <td className="py-2 pr-3 font-mono text-xs">{r.action}</td>
                    <td className="py-2 pr-3 font-mono text-xs">{r.target ?? "-"}</td>
                    <td className="py-2 font-mono text-xs break-all text-zinc-600 dark:text-zinc-400">
                      {Object.keys(r.meta as object).length ? JSON.stringify(r.meta) : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
