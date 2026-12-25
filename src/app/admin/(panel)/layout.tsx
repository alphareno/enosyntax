import Link from "next/link";
import { requireUser } from "@/lib/auth/dal";
import { logoutAction } from "../_actions/auth";
import { SubmitButton } from "../_components/SubmitButton";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/ads", label: "Ad slots" },
  { href: "/admin/settings", label: "Site settings" },
  { href: "/admin/verification", label: "Verification" },
  { href: "/admin/audit", label: "Audit log" },
  { href: "/admin/account", label: "Account" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const nav =
    user.role === "owner"
      ? [...NAV, { href: "/admin/users", label: "Users" }]
      : NAV.filter((n) => n.href !== "/admin/settings");
  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row">
      <aside className="md:w-52 md:shrink-0">
        <p className="mb-4 text-lg font-bold">EnoSyntax Admin</p>
        <nav aria-label="Admin" className="flex flex-wrap gap-1 md:flex-col">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-violet-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <p className="break-all">{user.email}</p>
          <p className="mb-3 capitalize">{user.role}</p>
          <form action={logoutAction}>
            <SubmitButton ghost pending="Signing out...">
              Sign out
            </SubmitButton>
          </form>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
