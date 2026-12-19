const SENSITIVE = /pass|secret|token|hash|cookie|authorization/i;
const MAX_STRING = 300;

export function sanitizeMeta(value: unknown, depth = 0): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!value || typeof value !== "object" || depth > 4) return out;
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE.test(k)) continue;
    if (typeof v === "string") {
      out[k] = v.length > MAX_STRING ? v.slice(0, MAX_STRING) + "..." : v;
    } else if (v && typeof v === "object" && !(v instanceof Date) && !Array.isArray(v)) {
      out[k] = sanitizeMeta(v, depth + 1);
    } else if (v instanceof Date) {
      out[k] = v.toISOString();
    } else {
      out[k] = v;
    }
  }
  return out;
}
