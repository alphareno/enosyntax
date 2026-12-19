import { eq, sql } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { contentOverrides } from "../db/schema.ts";
import { writeAudit, type AuditActor } from "../audit.ts";
import { MAX_FEATURED, type ContentOverride, type ContentType } from "./state.ts";

export class FeaturedLimitError extends Error {
  constructor() {
    super(`Only ${MAX_FEATURED} items can be featured.`);
  }
}

type Row = typeof contentOverrides.$inferSelect;

function toOverride(r: Row): ContentOverride {
  return {
    type: r.type as ContentType,
    slug: r.slug,
    published: r.published,
    featured: r.featured,
    featuredOrder: r.featuredOrder,
    note: r.note,
  };
}

export async function listOverrides(db: Db): Promise<ContentOverride[]> {
  return (await db.select().from(contentOverrides)).map(toOverride);
}

type Ctx = { actor: AuditActor; ip?: string };

export async function setPublished(db: Db, type: ContentType, slug: string, published: boolean, ctx: Ctx) {
  await db.transaction(async (tx) => {
    const values = { type, slug, published, updatedAt: new Date(), updatedBy: ctx.actor.id };
    await tx.insert(contentOverrides).values(values).onConflictDoUpdate({
      target: [contentOverrides.type, contentOverrides.slug],
      set: { published, updatedAt: values.updatedAt, updatedBy: values.updatedBy },
    });
    await writeAudit(tx, {
      actor: ctx.actor,
      action: published ? "content.publish" : "content.unpublish",
      target: `${type}:${slug}`,
      ip: ctx.ip,
    });
  });
}

/** `order` null = taruh di akhir. Menolak featured baru bila sudah penuh. */
export async function setFeatured(
  db: Db,
  type: ContentType,
  slug: string,
  featured: boolean,
  order: number | null,
  ctx: Ctx,
) {
  await db.transaction(async (tx) => {
    // Kunci antar transaksi supaya batas tidak terlampaui oleh dua request bersamaan.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('content_featured'))`);
    if (featured) {
      const rows = await tx.select().from(contentOverrides).where(eq(contentOverrides.featured, true));
      const already = rows.some((r) => r.type === type && r.slug === slug);
      if (!already && rows.length >= MAX_FEATURED) throw new FeaturedLimitError();
    }
    const featuredOrder = featured ? order : null;
    const updatedAt = new Date();
    await tx
      .insert(contentOverrides)
      .values({ type, slug, featured, featuredOrder, updatedAt, updatedBy: ctx.actor.id })
      .onConflictDoUpdate({
        target: [contentOverrides.type, contentOverrides.slug],
        set: { featured, featuredOrder, updatedAt, updatedBy: ctx.actor.id },
      });
    await writeAudit(tx, {
      actor: ctx.actor,
      action: featured ? "content.feature" : "content.unfeature",
      target: `${type}:${slug}`,
      meta: featured ? { order } : undefined,
      ip: ctx.ip,
    });
  });
}

export async function setNote(db: Db, type: ContentType, slug: string, note: string, ctx: Ctx) {
  await db.transaction(async (tx) => {
    const updatedAt = new Date();
    await tx
      .insert(contentOverrides)
      .values({ type, slug, note, updatedAt, updatedBy: ctx.actor.id })
      .onConflictDoUpdate({
        target: [contentOverrides.type, contentOverrides.slug],
        set: { note, updatedAt, updatedBy: ctx.actor.id },
      });
    // Isi catatan tidak masuk audit (bisa internal), hanya panjangnya.
    await writeAudit(tx, {
      actor: ctx.actor,
      action: "content.note",
      target: `${type}:${slug}`,
      meta: { length: note.length },
      ip: ctx.ip,
    });
  });
}
