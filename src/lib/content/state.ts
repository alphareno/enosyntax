import { z } from "zod";

export const CONTENT_TYPES = ["concept", "algorithm"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

/** Batas jumlah item featured di beranda. */
export const MAX_FEATURED = 6;

export const noteSchema = z.string().trim().max(2000);

export type ContentOverride = {
  type: ContentType;
  slug: string;
  published: boolean;
  featured: boolean;
  featuredOrder: number | null;
  note: string;
};

/** Bentuk yang aman di-cache: hanya yang dibutuhkan halaman publik, tanpa catatan editorial. */
export type ContentState = {
  hidden: string[];
  featured: { type: ContentType; slug: string }[];
};

export const EMPTY_STATE: ContentState = { hidden: [], featured: [] };

export const contentKey = (type: ContentType, slug: string) => `${type}:${slug}`;

export function isPublished(state: ContentState, type: ContentType, slug: string): boolean {
  return !state.hidden.includes(contentKey(type, slug));
}

export function deriveState(rows: ContentOverride[]): ContentState {
  const hidden = rows.filter((r) => !r.published).map((r) => contentKey(r.type, r.slug));
  const featured = rows
    .filter((r) => r.featured && r.published)
    .sort(
      (a, b) =>
        (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity) ||
        a.slug.localeCompare(b.slug),
    )
    .slice(0, MAX_FEATURED)
    .map((r) => ({ type: r.type, slug: r.slug }));
  return { hidden, featured };
}

/** Buang item yang tidak terbit dari sebuah daftar. */
export function visible<T extends { slug: string }>(state: ContentState, type: ContentType, items: T[]): T[] {
  return items.filter((i) => isPublished(state, type, i.slug));
}

/** Slug yang disembunyikan untuk satu tipe. */
export function hiddenSlugs(state: ContentState, type: ContentType): string[] {
  const prefix = `${type}:`;
  return state.hidden.filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length));
}
