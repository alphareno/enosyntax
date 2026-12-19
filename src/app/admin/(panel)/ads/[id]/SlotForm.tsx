"use client";

import { startTransition, useActionState, useState } from "react";
import { saveSlotAction } from "../../../_actions/ads";
import { Field, Notice, inputCls } from "../../../_components/ui";
import { SubmitButton } from "../../../_components/SubmitButton";
import type { ProviderConfig } from "@/lib/ads/schema";

type Initial = {
  id: string;
  enabled: boolean;
  width: number;
  height: number;
  startsAt: string;
  endsAt: string;
  config: ProviderConfig;
};

export function SlotForm({ initial, allowedHosts }: { initial: Initial; allowedHosts: string[] }) {
  const [state, action, pending] = useActionState(saveSlotAction, null);
  const [provider, setProvider] = useState<string>(initial.config.provider);
  const c = initial.config;
  const e = state?.errors ?? {};
  const house = c.provider === "house" ? c : null;
  const adsense = c.provider === "adsense" ? c : null;
  const script = c.provider === "script" ? c : null;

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
      <input type="hidden" name="id" value={initial.id} />
      <Notice state={state} />
      {Object.keys(e).length > 0 && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-300">
          Fix the highlighted fields.
        </p>
      )}

      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="enabled" defaultChecked={initial.enabled} className="h-4 w-4 accent-violet-600" />
        Enabled
      </label>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Width (px)" htmlFor="width" error={e.width}>
          <input id="width" name="width" type="number" min={1} max={1200} defaultValue={initial.width} required className={inputCls} />
        </Field>
        <Field label="Height (px)" htmlFor="height" error={e.height} hint="Reserved to avoid layout shift.">
          <input id="height" name="height" type="number" min={1} max={1200} defaultValue={initial.height} required className={inputCls} />
        </Field>
      </div>

      <Field label="Provider" htmlFor="provider">
        <select id="provider" name="provider" value={provider} onChange={(ev) => setProvider(ev.target.value)} className={inputCls}>
          <option value="placeholder">Placeholder</option>
          <option value="house">House ad (own banner)</option>
          <option value="adsense">AdSense</option>
          <option value="script">Generic script embed</option>
        </select>
      </Field>

      {provider === "house" && (
        <fieldset className="space-y-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
          <legend className="px-1 text-sm font-medium">House ad</legend>
          <Field label="Title" htmlFor="house_title" error={e["config.title"]}>
            <input id="house_title" name="house_title" defaultValue={house?.title} maxLength={80} className={inputCls} />
          </Field>
          <Field label="Body" htmlFor="house_body" error={e["config.body"]}>
            <textarea id="house_body" name="house_body" defaultValue={house?.body} maxLength={200} rows={2} className={inputCls} />
          </Field>
          <Field label="Button label" htmlFor="house_cta" error={e["config.ctaLabel"]}>
            <input id="house_cta" name="house_cta" defaultValue={house?.ctaLabel} maxLength={30} className={inputCls} />
          </Field>
          <Field label="Link" htmlFor="house_href" error={e["config.href"]} hint="https URL or a path like /concepts. Rendered with rel=sponsored.">
            <input id="house_href" name="house_href" defaultValue={house?.href} maxLength={500} className={inputCls} />
          </Field>
        </fieldset>
      )}

      {provider === "adsense" && (
        <fieldset className="space-y-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
          <legend className="px-1 text-sm font-medium">AdSense</legend>
          <Field label="Publisher ID" htmlFor="adsense_publisher" error={e["config.publisherId"]} hint="Format ca-pub-0000000000000000">
            <input id="adsense_publisher" name="adsense_publisher" defaultValue={adsense?.publisherId} className={inputCls} />
          </Field>
          <Field label="Ad slot ID" htmlFor="adsense_slot" error={e["config.slotId"]}>
            <input id="adsense_slot" name="adsense_slot" defaultValue={adsense?.slotId} className={inputCls} />
          </Field>
        </fieldset>
      )}

      {provider === "script" && (
        <fieldset className="space-y-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
          <legend className="px-1 text-sm font-medium">Script embed</legend>
          <Field label="Script URL" htmlFor="script_src" error={e["config.src"]} hint={`Allowed hosts: ${allowedHosts.join(", ")}`}>
            <input id="script_src" name="script_src" defaultValue={script?.src} className={inputCls} />
          </Field>
          <Field label="data-* attributes (one per line, name=value)" htmlFor="script_attrs" error={e["config.attrs"]}>
            <textarea
              id="script_attrs"
              name="script_attrs"
              rows={3}
              defaultValue={script?.attrs.map((a) => `${a.name}=${a.value}`).join("\n")}
              className={`${inputCls} font-mono`}
            />
          </Field>
        </fieldset>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Starts (UTC, optional)" htmlFor="startsAt" error={e.startsAt ?? e.schedule}>
          <input id="startsAt" name="startsAt" type="datetime-local" defaultValue={initial.startsAt} className={inputCls} />
        </Field>
        <Field label="Ends (UTC, optional)" htmlFor="endsAt" error={e.endsAt}>
          <input id="endsAt" name="endsAt" type="datetime-local" defaultValue={initial.endsAt} className={inputCls} />
        </Field>
      </div>

      <SubmitButton busy={pending}>Save slot</SubmitButton>
    </form>
  );
}
