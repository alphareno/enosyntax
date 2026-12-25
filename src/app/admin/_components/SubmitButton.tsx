"use client";

import { useFormStatus } from "react-dom";
import { btnGhost, btnPrimary } from "./ui";

/** `busy` untuk form dengan onSubmit manual, selain itu status form dipakai. */
export function SubmitButton({
  children,
  pending: label = "Saving...",
  busy,
  ghost,
  "aria-label": ariaLabel,
}: {
  children: React.ReactNode;
  pending?: string;
  busy?: boolean;
  ghost?: boolean;
  "aria-label"?: string;
}) {
  const status = useFormStatus();
  const pending = busy ?? status.pending;
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={ariaLabel}
      className={ghost ? btnGhost : btnPrimary}
    >
      {pending ? label : children}
    </button>
  );
}
