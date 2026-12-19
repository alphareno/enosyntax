import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/dal";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <div className="flex min-h-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-xl font-bold">EnoSyntax Admin</h1>
        <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">Sign in to manage ads and settings.</p>
        <LoginForm />
      </div>
    </div>
  );
}
