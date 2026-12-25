"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import enoConfused from "@/assets/eno-confused.webp";
import { Art } from "@/components/brand";

// Sengaja tidak menampilkan error.message atau stack. Hanya digest untuk dicocokkan dengan log server.
export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-3 py-12 sm:py-16 text-center sm:px-6">
      <Art src={enoConfused} className="w-28" />
      <h1 className="h-page mt-6">
        Something went wrong
      </h1>
      <p className="lead mt-3">
        An unexpected error happened. You can try again or go back home.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-sm text-muted">
          Ref: {error.digest}
        </p>
      )}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => retry()}
          className="btn btn-primary"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
        <Link
          href="/"
          className="btn btn-secondary"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
