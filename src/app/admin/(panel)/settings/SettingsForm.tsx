"use client";

import { startTransition, useActionState } from "react";
import { saveSettingsAction } from "../../_actions/settings";
import { Field, Notice, inputCls } from "../../_components/ui";
import { SubmitButton } from "../../_components/SubmitButton";
import type { SiteSettings } from "@/lib/settings";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, null);
  const e = state?.errors ?? {};
  return (
        <form
      onSubmit={(ev) => {
        // Submit manual supaya React tidak mereset field setelah action (select dan input tetap).
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
      className="space-y-4"
    >
      <Notice state={state} />
      <Field label="Site name" htmlFor="siteName" error={e.siteName}>
        <input id="siteName" name="siteName" defaultValue={initial.siteName} required maxLength={60} className={inputCls} />
      </Field>
      <Field label="Site URL" htmlFor="siteUrl" error={e.siteUrl} hint="Canonical https URL, for example https://enosyntax.dev">
        <input id="siteUrl" name="siteUrl" defaultValue={initial.siteUrl} maxLength={300} className={inputCls} />
      </Field>
      <Field label="Analytics ID" htmlFor="analyticsId" error={e.analyticsId} hint="Property or site ID only, not a script.">
        <input id="analyticsId" name="analyticsId" defaultValue={initial.analyticsId} maxLength={60} className={inputCls} />
      </Field>
      <Field label="Donation link" htmlFor="donationUrl" error={e.donationUrl}>
        <input id="donationUrl" name="donationUrl" defaultValue={initial.donationUrl} maxLength={300} className={inputCls} />
      </Field>
      <Field label="Sponsor link" htmlFor="sponsorUrl" error={e.sponsorUrl}>
        <input id="sponsorUrl" name="sponsorUrl" defaultValue={initial.sponsorUrl} maxLength={300} className={inputCls} />
      </Field>
      <SubmitButton busy={pending}>Save settings</SubmitButton>
    </form>
  );
}
