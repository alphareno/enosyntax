import { requireUser } from "@/lib/auth/dal";
import { requireDb } from "@/lib/db/client";
import { listOverrides } from "@/lib/content/repository";
import { MAX_FEATURED, contentKey, type ContentOverride, type ContentType } from "@/lib/content/state";
import { readSnippetStatuses } from "@/lib/verification";
import { concepts, algorithms, languages } from "@/data";
import { Badge, Card, PageTitle, btnGhost, inputCls } from "../../_components/ui";
import { SubmitButton } from "../../_components/SubmitButton";
import { setFeaturedAction, setNoteAction, setPublishedAction } from "../../_actions/content";

export const metadata = { title: "Content" };

const ERRORS: Record<string, string> = {
  "featured-limit": `The homepage can feature at most ${MAX_FEATURED} items. Unfeature one first.`,
  "note-too-long": "Notes can be at most 2000 characters.",
  unknown: "Unknown content item.",
};

type Search = { q?: string; type?: string; status?: string; featured?: string; error?: string };

const LANG_NAME = new Map(languages.map((l) => [l.id, l.name]));

export default async function ContentPage({ searchParams }: { searchParams: Promise<Search> }) {
  const user = await requireUser();
  const isOwner = user.role === "owner";
  const sp = await searchParams;
  const [rows, statuses] = await Promise.all([listOverrides(requireDb()), readSnippetStatuses()]);
  const overrides = new Map<string, ContentOverride>(rows.map((r) => [contentKey(r.type, r.slug), r]));
  const reportLoaded = Object.keys(statuses).length > 0;

  const items = [
    ...concepts.map((c) => ({ type: "concept" as ContentType, slug: c.slug, title: c.title })),
    ...algorithms.map((a) => ({ type: "algorithm" as ContentType, slug: a.slug, title: a.title })),
  ].map((i) => {
    const o = overrides.get(contentKey(i.type, i.slug));
    return {
      ...i,
      published: o?.published ?? true,
      featured: o?.featured ?? false,
      order: o?.featuredOrder ?? null,
      note: o?.note ?? "",
      langs: statuses[contentKey(i.type, i.slug)] ?? {},
    };
  });

  const q = (sp.q ?? "").trim().toLowerCase();
  const shown = items.filter(
    (i) =>
      (!q || i.title.toLowerCase().includes(q) || i.slug.includes(q)) &&
      (sp.type !== "concept" && sp.type !== "algorithm" ? true : i.type === sp.type) &&
      (sp.status === "published" ? i.published : sp.status === "hidden" ? !i.published : true) &&
      (sp.featured === "yes" ? i.featured : true),
  );
  const featuredCount = items.filter((i) => i.featured).length;

  return (
    <>
      <PageTitle title="Content" />
      {sp.error && ERRORS[sp.error] && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-300">
          {ERRORS[sp.error]}
        </p>
      )}
      <p className="mb-4 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
        Unpublished items disappear from lists, search and the sitemap, and their page returns 404. Featured items ({featuredCount}/{MAX_FEATURED}) appear on the homepage in order.
        {isOwner ? "" : " Only owners can change featured items."} Public pages pick up changes on their next visit.
      </p>

      <form method="get" className="mb-4 flex flex-wrap items-end gap-3" aria-label="Filter content">
        <div>
          <label htmlFor="f-q" className="mb-1 block text-xs font-medium">Search</label>
          <input id="f-q" name="q" defaultValue={sp.q ?? ""} className={inputCls} />
        </div>
        <div>
          <label htmlFor="f-type" className="mb-1 block text-xs font-medium">Type</label>
          <select id="f-type" name="type" defaultValue={sp.type ?? ""} className={inputCls}>
            <option value="">All</option>
            <option value="concept">Concepts</option>
            <option value="algorithm">Algorithms</option>
          </select>
        </div>
        <div>
          <label htmlFor="f-status" className="mb-1 block text-xs font-medium">Status</label>
          <select id="f-status" name="status" defaultValue={sp.status ?? ""} className={inputCls}>
            <option value="">All</option>
            <option value="published">Published</option>
            <option value="hidden">Unpublished</option>
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="featured" value="yes" defaultChecked={sp.featured === "yes"} />
          Featured only
        </label>
        <button type="submit" className={btnGhost}>Filter</button>
      </form>

      <p className="mb-2 text-xs text-zinc-500" aria-live="polite">{shown.length} of {items.length} items</p>
      {!reportLoaded && (
        <p className="mb-3 text-sm text-zinc-500 dark:text-zinc-400">
          No verification report found, so snippet status is empty. Run the verify script to generate one.
        </p>
      )}

      <ul className="grid gap-3">
        {shown.map((i) => {
          const id = `${i.type}-${i.slug}`;
          const langEntries = Object.entries(i.langs);
          const failing = langEntries.filter(([, s]) => s === "fail");
          return (
            <li key={id} data-testid={`content-${id}`}>
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{i.title}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      <code>{i.type}/{i.slug}</code>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {i.featured && <Badge tone="amber">Featured #{i.order ?? "-"}</Badge>}
                    {i.published ? <Badge tone="green">Published</Badge> : <Badge tone="red">Unpublished</Badge>}
                    <form action={setPublishedAction}>
                      <input type="hidden" name="type" value={i.type} />
                      <input type="hidden" name="slug" value={i.slug} />
                      <input type="hidden" name="published" value={i.published ? "0" : "1"} />
                      <SubmitButton ghost aria-label={`${i.published ? "Unpublish" : "Publish"} ${i.title}`}>
                        {i.published ? "Unpublish" : "Publish"}
                      </SubmitButton>
                    </form>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium">Snippets:</span>
                  {langEntries.length === 0 ? (
                    <span className="text-zinc-500">no data</span>
                  ) : failing.length === 0 ? (
                    <Badge tone="green">{langEntries.length} verified</Badge>
                  ) : (
                    failing.map(([l]) => <Badge key={l} tone="red">{LANG_NAME.get(l) ?? l} failed</Badge>)
                  )}
                  {langEntries.length > 0 && (
                    <details>
                      <summary className="cursor-pointer text-violet-700 dark:text-violet-300">All languages</summary>
                      <ul className="mt-2 flex flex-wrap gap-1">
                        {langEntries.map(([l, s]) => (
                          <li key={l}>
                            <Badge tone={s === "pass" ? "green" : s === "fail" ? "red" : "zinc"}>
                              {LANG_NAME.get(l) ?? l}: {s === "pass" ? "ok" : s === "fail" ? "failed" : "skipped"}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  {isOwner ? (
                    <form action={setFeaturedAction} className="flex flex-wrap items-end gap-3">
                      <input type="hidden" name="type" value={i.type} />
                      <input type="hidden" name="slug" value={i.slug} />
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" name="featured" defaultChecked={i.featured} />
                        Featured
                      </label>
                      <div>
                        <label htmlFor={`order-${id}`} className="mb-1 block text-xs font-medium">Order</label>
                        <input id={`order-${id}`} name="order" type="number" min={1} max={99} defaultValue={i.order ?? ""} className={`${inputCls} w-20`} />
                      </div>
                      <SubmitButton ghost aria-label={`Save featured for ${i.title}`}>Save</SubmitButton>
                    </form>
                  ) : (
                    <p className="text-sm text-zinc-500">Featured: {i.featured ? `yes (#${i.order ?? "-"})` : "no"}</p>
                  )}
                  <form action={setNoteAction} className="flex items-end gap-2">
                    <input type="hidden" name="type" value={i.type} />
                    <input type="hidden" name="slug" value={i.slug} />
                    <div className="min-w-0 flex-1">
                      <label htmlFor={`note-${id}`} className="mb-1 block text-xs font-medium">Internal note (admins only)</label>
                      <textarea id={`note-${id}`} name="note" rows={2} maxLength={2000} defaultValue={i.note} className={inputCls} />
                    </div>
                    <SubmitButton ghost aria-label={`Save note for ${i.title}`}>Save</SubmitButton>
                  </form>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}
