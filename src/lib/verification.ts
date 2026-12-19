import { readFile } from "node:fs/promises";
import path from "node:path";

export type VerificationSummary = {
  available: boolean;
  generatedAt?: string;
  total?: number;
  passed?: number;
  failed?: number;
  skipped?: number;
  failures: { id: string; detail: string }[];
};

type Loose = Record<string, unknown>;
const num = (v: unknown) => (typeof v === "number" ? v : undefined);
const s = (v: unknown, max = 300) => (typeof v === "string" ? v.slice(0, max) : "");

/** Membaca scripts/verification-report.json (stream A) dengan toleran terhadap bentuk. */
export function summarizeReport(raw: unknown): VerificationSummary {
  if (!raw || typeof raw !== "object") return { available: false, failures: [] };
  const r = raw as Loose;
  const summary = (r.summary && typeof r.summary === "object" ? r.summary : r) as Loose;
  const list = [r.results, r.items, r.snippets, r.checks].find(Array.isArray) as Loose[] | undefined;

  const status = (x: Loose) => s(x.status ?? x.result ?? (x.ok === false ? "fail" : x.ok === true ? "pass" : ""), 20).toLowerCase();
  const isFail = (x: Loose) => /fail|error/.test(status(x));
  const failuresSrc = (Array.isArray(r.failures) ? (r.failures as Loose[]) : list?.filter(isFail)) ?? [];

  const total = num(summary.total) ?? list?.length;
  const failed = num(summary.failed) ?? num(summary.failures) ?? (list ? list.filter(isFail).length : failuresSrc.length);
  const skipped = num(summary.skipped) ?? (list ? list.filter((x) => /skip/.test(status(x))).length : undefined);
  const passed = num(summary.passed) ?? (total !== undefined ? total - failed - (skipped ?? 0) : undefined);

  return {
    available: true,
    generatedAt: s(r.generatedAt ?? r.generated_at ?? r.date ?? r.timestamp, 40) || undefined,
    total,
    passed,
    failed,
    skipped,
    failures: failuresSrc.slice(0, 50).map((f) => ({
      id: s(f.id ?? f.slug ?? f.name ?? f.title, 120) || "unknown",
      detail: s(f.error ?? f.message ?? f.detail ?? f.reason ?? f.language, 300),
    })),
  };
}

export async function readVerificationReport(): Promise<VerificationSummary> {
  try {
    const file = path.join(process.cwd(), "scripts", "verification-report.json");
    return summarizeReport(JSON.parse(await readFile(file, "utf8")));
  } catch {
    return { available: false, failures: [] };
  }
}

export type SnippetStatus = "pass" | "fail" | "skip";
/** Kunci "type:slug" lalu bahasa. */
export type SnippetStatuses = Record<string, Record<string, SnippetStatus>>;

/** Status per item dan bahasa dari laporan (format toleran). Kegagalan menang atas lulus. */
export function snippetStatuses(raw: unknown): SnippetStatuses {
  const out: SnippetStatuses = {};
  if (!raw || typeof raw !== "object") return out;
  const r = raw as Loose;
  const list = [r.snippets, r.results, r.items, r.checks].find(Array.isArray) as Loose[] | undefined;
  for (const x of list ?? []) {
    if (!x || typeof x !== "object") continue;
    const slug = s(x.slug, 120);
    const type = s(x.kind ?? x.type, 20);
    const lang = s(x.language ?? x.lang, 40);
    if (!slug || !lang || (type !== "concept" && type !== "algorithm")) continue;
    const st = s(x.status ?? x.result ?? (x.ok === false ? "fail" : x.ok === true ? "pass" : ""), 20).toLowerCase();
    const next: SnippetStatus = /fail|error/.test(st) ? "fail" : /skip|exclu/.test(st) ? "skip" : "pass";
    const bucket = (out[`${type}:${slug}`] ??= {});
    if (bucket[lang] !== "fail") bucket[lang] = next;
  }
  return out;
}

export async function readSnippetStatuses(): Promise<SnippetStatuses> {
  try {
    const file = path.join(process.cwd(), "scripts", "verification-report.json");
    return snippetStatuses(JSON.parse(await readFile(file, "utf8")));
  } catch {
    return {};
  }
}
