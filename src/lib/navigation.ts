import { useSyncExternalStore } from "react";

/** Path tujuan selama perpindahan halaman berjalan, null kalau tidak ada. */
let pending: string | null = null;
let current = "";
const listeners = new Set<() => void>();

function set(path: string | null) {
  if (path === pending) return;
  pending = path;
  listeners.forEach((l) => l());
}

/** Dipanggil src/instrumentation-client.ts. Pindah hash atau query di halaman yang sama tidak dihitung. */
export function startNavigation(url: string) {
  const { pathname } = new URL(url, window.location.href);
  set(pathname === current ? null : pathname);
}

export function finishNavigation(pathname: string) {
  current = pathname;
  set(null);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePendingPath() {
  return useSyncExternalStore(
    subscribe,
    () => pending,
    () => null,
  );
}
