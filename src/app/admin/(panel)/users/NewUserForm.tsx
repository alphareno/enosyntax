"use client";

import { useActionState } from "react";
import { createUserAction } from "../../_actions/users";
import { Field, Notice, inputCls } from "../../_components/ui";
import { SubmitButton } from "../../_components/SubmitButton";

export function NewUserForm() {
  const [state, action] = useActionState(createUserAction, null);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="space-y-4">
      <Notice state={state} />
      <Field label="Email" htmlFor="nu-email" error={e.email}>
        <input id="nu-email" name="email" type="email" required maxLength={254} autoComplete="off" className={inputCls} />
      </Field>
      <Field label="Temporary password" htmlFor="nu-password" error={e.password} hint="At least 12 characters. Share it out of band.">
        <input id="nu-password" name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className={inputCls} />
      </Field>
      <Field label="Role" htmlFor="nu-role" error={e.role}>
        <select id="nu-role" name="role" defaultValue="editor" className={inputCls}>
          <option value="editor">Editor (ads, read-only elsewhere)</option>
          <option value="owner">Owner (everything)</option>
        </select>
      </Field>
      <SubmitButton>Create user</SubmitButton>
    </form>
  );
}
