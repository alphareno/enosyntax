"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { clsx } from "clsx";

interface CodeBlockProps {
  code: string;
  language: string;
  color?: string;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API ditolak atau tidak ada, coba cara lama.
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    area.remove();
  }
}

export function CodeBlock({ code, language, color }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const [failed, setFailed] = useState(false);

  const handleCopy = async () => {
    const ok = await copyText(code);
    setFailed(!ok);
    setCopied(ok);
    setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, ok ? 2000 : 4000);
  };

  return (
    <div className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100/80 px-4 py-2 dark:border-zinc-700 dark:bg-zinc-800/80">
        <span className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
          {color && (
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: color }}
            />
          )}
          {language}
        </span>
        {failed && (
          <span
            role="status"
            className="ml-auto mr-2 text-xs text-red-600 dark:text-red-400"
          >
            Couldn&apos;t copy. Select the code and press Ctrl+C.
          </span>
        )}
        <button
          onClick={handleCopy}
          className={clsx(
            "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all",
            copied
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : "text-zinc-600 hover:bg-zinc-200 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-300"
          )}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code */}
      <div className="overflow-x-auto">
        <pre className="p-4 text-sm leading-relaxed">
          <code className="font-mono text-zinc-800 dark:text-zinc-200">
            {code}
          </code>
        </pre>
      </div>
    </div>
  );
}
