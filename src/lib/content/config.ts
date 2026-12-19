import { unstable_cache } from "next/cache";
import { getDb } from "../db/client.ts";
import { listOverrides } from "./repository.ts";
import { EMPTY_STATE, deriveState, type ContentState } from "./state.ts";

export const CONTENT_TAG = "content";

const loadState = unstable_cache(
  async (): Promise<ContentState> => {
    const db = getDb();
    if (!db) return EMPTY_STATE;
    // Error sengaja dilempar supaya kegagalan DB tidak ikut ter-cache.
    return deriveState(await listOverrides(db));
  },
  ["content-state-v1"],
  { tags: [CONTENT_TAG], revalidate: 300 },
);

/** State konten untuk render publik. Tidak pernah melempar: DB mati = semua terbit, tanpa featured. */
export async function getContentState(): Promise<ContentState> {
  try {
    return await loadState();
  } catch {
    return EMPTY_STATE;
  }
}
