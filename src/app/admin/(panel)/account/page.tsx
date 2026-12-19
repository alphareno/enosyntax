import { requireUser } from "@/lib/auth/dal";
import { Card, PageTitle } from "../../_components/ui";
import { PasswordForm } from "./PasswordForm";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <PageTitle title="Account" />
      <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
        Signed in as <strong>{user.email}</strong> ({user.role}).
      </p>
      <Card title="Change password" className="max-w-md">
        <PasswordForm />
      </Card>
    </>
  );
}
