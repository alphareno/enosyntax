"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

// Sengaja tidak menampilkan error.message atau stack. Hanya digest untuk dicocokkan dengan log server.
export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-semibold text-red-600 dark:text-red-400">
        Error
      </p>
      <h1 className="mt-2 text-3xl font-bold text-zinc-900 dark:text-white">
        Something went wrong
      </h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        An unexpected error happened. You can try again or go back home.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
          Ref: {error.digest}
        </p>
      )}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl border border-zinc-200 px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
