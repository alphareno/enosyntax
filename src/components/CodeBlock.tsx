"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { clsx } from "clsx";
import { LanguageTile } from "./brand";
import type { Language } from "@/data/languages";
import type { CodeToken } from "@/lib/highlight";

interface CodeBlockProps {
  code: string;
  /** Hasil highlight dari server. Tanpa ini kode tampil polos. */
  tokens?: CodeToken[];
  language: string;
  info?: Language;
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

export function CodeBlock({ code, tokens, language, info }: CodeBlockProps) {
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
    <div className="overflow-hidden rounded-lg border border-line bg-code">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-card px-3 py-1.5 sm:min-h-14 sm:px-4 sm:py-2">
        <span className="flex items-center gap-2.5 font-mono text-sm font-semibold sm:gap-3 sm:text-base text-ink">
          {info && <LanguageTile language={info} size="sm" />}
          {language}
        </span>
        {failed && (
          <span role="status" className="ml-auto text-sm text-red-700 dark:text-red-300">
            Couldn&apos;t copy. Select the code and press Ctrl+C.
          </span>
        )}
        <button
          onClick={handleCopy}
          className={clsx(
            "flex h-9 shrink-0 items-center gap-1.5 rounded-[5px] border px-2.5 text-[13px] font-semibold transition active:scale-95 sm:h-10 sm:gap-2 sm:px-3 sm:text-sm",
            copied
              ? "border-transparent bg-ok text-ok-ink"
              : "border-line text-accent hover:bg-tile",
          )}
        >
          {copied ? <Check className="pop h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${language} code`}>
        <pre className="p-3 text-[13px] leading-[21px] sm:p-5 sm:text-[15px] sm:leading-6">
          <code className="font-mono text-prose">
            {tokens
              ? tokens.map((t, i) =>
                  typeof t === "string" ? (
                    t
                  ) : (
                    <span key={i} className={`tok-${t[1]}`}>
                      {t[0]}
                    </span>
                  ),
                )
              : code}
          </code>
        </pre>
      </div>
    </div>
  );
}
