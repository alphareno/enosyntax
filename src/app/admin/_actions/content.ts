"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { requireDb } from "@/lib/db/client";
import { assertSameOrigin, requestMeta, requireUser } from "@/lib/auth/dal";
import { CONTENT_TAG } from "@/lib/content/config";
import { FeaturedLimitError, setFeatured, setNote, setPublished } from "@/lib/content/repository";
import { noteSchema, type ContentType } from "@/lib/content/state";
import { concepts, algorithms } from "@/data";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** Tipe dan slug harus ada di konten git, bukan nilai bebas dari form. */
function readItem(f: FormData): { type: ContentType; slug: string } | null {
  const type = str(f, "type");
  const slug = str(f, "slug");
  const list = type === "concept" ? concepts : type === "algorithm" ? algorithms : null;
  return list?.some((i) => i.slug === slug) ? { type: type as ContentType, slug } : null;
}

/** Editor dan owner boleh. Aksi ini bisa dibalik dan tercatat di audit log. */
export async function setPublishedAction(formData: FormData): Promise<void> {
  await assertSameOrigin();
  const user = await requireUser();
  const item = readItem(formData);
  if (!item) redirect("/admin/content?error=unknown");
  const { ip } = await requestMeta();
  await setPublished(requireDb(), item.type, item.slug, formData.get("published") === "1", {
    actor: { id: user.userId, email: user.email },
    ip,
  });
  updateTag(CONTENT_TAG);
}

/** Hanya owner: featured menentukan isi beranda, bukan sekadar koreksi konten. */
export async function setFeaturedAction(formData: FormData): Promise<void> {
  await assertSameOrigin();
  const user = await requireUser("owner");
  const item = readItem(formData);
  if (!item) redirect("/admin/content?error=unknown");
  const featured = formData.get("featured") === "on";
  const rawOrder = Number(str(formData, "order"));
  const order = Number.isInteger(rawOrder) && rawOrder >= 1 && rawOrder <= 99 ? rawOrder : null;
  const { ip } = await requestMeta();
  try {
    await setFeatured(requireDb(), item.type, item.slug, featured, order, {
      actor: { id: user.userId, email: user.email },
      ip,
    });
  } catch (e) {
    if (e instanceof FeaturedLimitError) redirect("/admin/content?error=featured-limit");
    throw e;
  }
  updateTag(CONTENT_TAG);
}

export async function setNoteAction(formData: FormData): Promise<void> {
  await assertSameOrigin();
  const user = await requireUser();
  const item = readItem(formData);
  if (!item) redirect("/admin/content?error=unknown");
  const note = noteSchema.safeParse(String(formData.get("note") ?? ""));
  if (!note.success) redirect("/admin/content?error=note-too-long");
  const { ip } = await requestMeta();
  await setNote(requireDb(), item.type, item.slug, note.data, {
    actor: { id: user.userId, email: user.email },
    ip,
  });
}
