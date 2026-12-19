"use client";

import { useActionState } from "react";
import { changePasswordAction } from "../../_actions/auth";
import { Field, Notice, inputCls } from "../../_components/ui";
import { SubmitButton } from "../../_components/SubmitButton";

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, null);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="space-y-4">
      <Notice state={state} />
      <Field label="Current password" htmlFor="current" error={e.current}>
        <input id="current" name="current" type="password" autoComplete="current-password" required className={inputCls} />
      </Field>
      <Field label="New password" htmlFor="next" error={e.next} hint="At least 12 characters.">
        <input id="next" name="next" type="password" autoComplete="new-password" required minLength={12} maxLength={128} className={inputCls} />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm" error={e.confirm}>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={inputCls} />
      </Field>
      <SubmitButton>Change password</SubmitButton>
    </form>
  );
}
