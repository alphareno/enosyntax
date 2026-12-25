import { asc } from "drizzle-orm";
import { requireUser } from "@/lib/auth/dal";
import { requireDb } from "@/lib/db/client";
import { adminUsers } from "@/lib/db/schema";
import { Badge, Card, PageTitle } from "../../_components/ui";
import { SubmitButton } from "../../_components/SubmitButton";
import { setUserDisabledAction } from "../../_actions/users";
import { NewUserForm } from "./NewUserForm";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requireUser("owner");
  const users = await requireDb().select().from(adminUsers).orderBy(asc(adminUsers.createdAt));
  return (
    <>
      <PageTitle title="Users" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Accounts">
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {users.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{u.email}</p>
                  <p className="text-xs text-zinc-500">
                    {u.role} &middot; last login {u.lastLoginAt ? u.lastLoginAt.toISOString().slice(0, 16).replace("T", " ") : "never"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {u.disabled && <Badge tone="red">Disabled</Badge>}
                  {u.id !== me.userId && (
                    <form action={setUserDisabledAction}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="disabled" value={u.disabled ? "0" : "1"} />
                      <SubmitButton ghost>
                        {u.disabled ? "Enable" : "Disable"}
                      </SubmitButton>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Add user">
          <NewUserForm />
        </Card>
      </div>
    </>
  );
}
