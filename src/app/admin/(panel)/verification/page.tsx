import { requireUser } from "@/lib/auth/dal";
import { readVerificationReport } from "@/lib/verification";
import { Card, PageTitle } from "../../_components/ui";

export const metadata = { title: "Verification" };

export default async function VerificationPage() {
  await requireUser();
  const r = await readVerificationReport();
  return (
    <>
      <PageTitle title="Snippet verification" />
      {!r.available ? (
        <Card>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No report found. It is read from <code>scripts/verification-report.json</code> after the verify script runs.
          </p>
        </Card>
      ) : (
        <>
          <dl className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Total", r.total],
              ["Passed", r.passed],
              ["Failed", r.failed],
              ["Skipped", r.skipped],
            ].map(([k, v]) => (
              <div key={String(k)} className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <dt className="text-xs text-zinc-500 dark:text-zinc-400">{k}</dt>
                <dd className="mt-1 text-2xl font-bold">{v ?? "-"}</dd>
              </div>
            ))}
          </dl>
          {r.generatedAt && <p className="mb-3 text-xs text-zinc-500">Generated: {r.generatedAt}</p>}
          <Card title={`Failures (${r.failures.length})`}>
            {r.failures.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">No failures.</p>
            ) : (
              <ul className="divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
                {r.failures.map((f, i) => (
                  <li key={`${f.id}-${i}`} className="py-2">
                    <code className="font-medium">{f.id}</code>
                    {f.detail && <p className="text-zinc-600 dark:text-zinc-400">{f.detail}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </>
  );
}
