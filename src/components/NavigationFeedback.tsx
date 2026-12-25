"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { finishNavigation, usePendingPath } from "@/lib/navigation";
import { PageSkeleton } from "./PageSkeleton";

/**
 * Bar di atas layar dan skeleton halaman tujuan. Keduanya muncul lewat jeda CSS, jadi
 * perpindahan yang cepat tidak berkedip. Halaman publik tidak memakai loading.tsx karena
 * itu menyembunyikan isi HTML statis sampai JavaScript jalan.
 */
export function NavigationFeedback() {
  const pathname = usePathname();
  const pending = usePendingPath();
  const previous = useRef(pathname);
  const isAdmin = (path: string) => path.startsWith("/admin");

  useEffect(() => {
    finishNavigation(pathname);
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document
      .getElementById("main-content")
      ?.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
  }, [pathname]);

  if (!pending) return null;
  return (
    <>
      <div aria-hidden="true" data-testid="nav-progress" className="nav-progress" />
      {!isAdmin(pathname) && !isAdmin(pending) && <PageSkeleton path={pending} />}
    </>
  );
}
