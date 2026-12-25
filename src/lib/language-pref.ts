import { useSyncExternalStore } from "react";
import { languages } from "@/data/languages";

export const LANG_STORAGE_KEY = "enosyntax:lang";

const listeners = new Set<() => void>();
let current: string | null = null;
let initialized = false;

/** Mengembalikan id bahasa kalau valid, selain itu null. */
export function parseLang(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return languages.find((l) => l.id === value)?.id ?? null;
}

function readStorage(): string | null {
  try {
    return parseLang(window.localStorage.getItem(LANG_STORAGE_KEY));
  } catch {
    return null;
  }
}

function writeStorage(id: string | null) {
  try {
    if (id) window.localStorage.setItem(LANG_STORAGE_KEY, id);
    else window.localStorage.removeItem(LANG_STORAGE_KEY);
  } catch {
    // localStorage tidak tersedia, pilihan hanya hidup di memori.
  }
}

function readUrl(): string | null {
  return parseLang(new URLSearchParams(window.location.search).get("lang"));
}

/** Navigasi client tidak memuat ulang modul ini, jadi ?lang= perlu dibaca lagi saat halaman terpasang. */
export function syncLangFromUrl() {
  const fromUrl = readUrl();
  if (fromUrl) setLangPref(fromUrl);
}

function init() {
  initialized = true;
  const fromUrl = readUrl();
  current = fromUrl ?? readStorage();
  if (fromUrl) writeStorage(fromUrl);
}

export function getLangPref(): string | null {
  if (typeof window === "undefined") return null;
  if (!initialized) init();
  return current;
}

export function setLangPref(id: string | null) {
  if (typeof window === "undefined") return;
  const next = id === null ? null : parseLang(id);
  if (id !== null && next === null) return;
  initialized = true;
  current = next;
  writeStorage(next);
  listeners.forEach((l) => l());
}

export function subscribeLangPref(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Server dan render hydration awal selalu null, nilai asli masuk setelah mount. */
export function useLangPref(): [string | null, (id: string | null) => void] {
  const lang = useSyncExternalStore(subscribeLangPref, getLangPref, () => null);
  return [lang, setLangPref];
}
