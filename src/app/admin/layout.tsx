import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | EnoSyntax Admin" },
  robots: { index: false, follow: false },
};

/**
 * Menutup Header/Footer situs publik dengan overlay penuh. Tidak perlu mengubah
 * root layout milik stream lain. Bila root layout dipecah dengan route group,
 * cukup buang `fixed inset-0`.
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[100] overflow-auto bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {children}
    </div>
  );
}
