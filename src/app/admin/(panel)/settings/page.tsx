import { requireUser } from "@/lib/auth/dal";
import { requireDb } from "@/lib/db/client";
import { getSettings } from "@/lib/settings";
import { Card, PageTitle } from "../../_components/ui";
import { SettingsForm } from "./SettingsForm";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  await requireUser("owner");
  const settings = await getSettings(requireDb());
  return (
    <>
      <PageTitle title="Site settings" />
      <Card className="max-w-xl">
        <SettingsForm initial={settings} />
      </Card>
    </>
  );
}
