import { createCssVariablesTheme, createHighlighter, type Highlighter } from "shiki";
import { languages } from "@/data/languages";
import type { CodeExample } from "@/data/types";

/** Teks polos, atau [teks, jenis token]. Bentuk ringkas supaya payload ke client kecil. */
export type CodeToken = string | [text: string, kind: string];

export type HighlightedExample = CodeExample & { tokens: CodeToken[] };

// Jenis lain (punctuation, parameter, dst) memakai warna teks biasa.
const KINDS: Record<string, string> = {
  keyword: "keyword",
  string: "string",
  "string-expression": "string",
  comment: "comment",
  constant: "constant",
  function: "function",
};

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter() {
  highlighter ??= createHighlighter({
    langs: languages.map((l) => l.id),
    themes: [createCssVariablesTheme({ name: "css-variables", variablePrefix: "--shiki-" })],
  });
  return highlighter;
}

/** Hanya untuk server. Gabungan teks semua token selalu sama dengan kode aslinya. */
export async function highlight(code: string, language: string): Promise<CodeToken[]> {
  const { tokens } = (await getHighlighter()).codeToTokens(code, {
    lang: language as never,
    theme: "css-variables",
  });
  const out: CodeToken[] = [];
  const push = (text: string, kind?: string) => {
    const last = out.at(-1);
    if (kind) {
      if (Array.isArray(last) && last[1] === kind) last[0] += text;
      else out.push([text, kind]);
    } else if (typeof last === "string") out[out.length - 1] = last + text;
    else out.push(text);
  };
  tokens.forEach((line, i) => {
    if (i > 0) push("\n");
    for (const t of line) {
      const kind = t.color?.match(/--shiki-token-([\w-]+)/)?.[1];
      push(t.content, t.content.trim() ? KINDS[kind ?? ""] : undefined);
    }
  });
  return out;
}

export function highlightExamples(examples: CodeExample[]): Promise<HighlightedExample[]> {
  return Promise.all(
    examples.map(async (e) => ({ ...e, tokens: await highlight(e.code, e.language) })),
  );
}
