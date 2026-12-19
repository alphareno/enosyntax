"use client";

import { useFormStatus } from "react-dom";
import { btnPrimary } from "./ui";

/** `busy` untuk form dengan onSubmit manual, selain itu status form dipakai. */
export function SubmitButton({
  children,
  pending: label = "Saving...",
  busy,
}: {
  children: React.ReactNode;
  pending?: string;
  busy?: boolean;
}) {
  const status = useFormStatus();
  const pending = busy ?? status.pending;
  return (
    <button type="submit" disabled={pending} className={btnPrimary}>
      {pending ? label : children}
    </button>
  );
}
