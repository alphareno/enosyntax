"use client";

import { useActionState } from "react";
import { loginAction } from "../_actions/auth";
import { Field, Notice, inputCls } from "../_components/ui";
import { SubmitButton } from "../_components/SubmitButton";

export function LoginForm() {
  const [state, action] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <Notice state={state} />
      <Field label="Email" htmlFor="email">
        <input id="email" name="email" type="email" autoComplete="username" required maxLength={254} className={inputCls} />
      </Field>
      <Field label="Password" htmlFor="password">
        <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={1024} className={inputCls} />
      </Field>
      <SubmitButton pending="Signing in...">Sign in</SubmitButton>
    </form>
  );
}
