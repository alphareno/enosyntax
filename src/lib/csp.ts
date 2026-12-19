// Satu-satunya tempat mengatur CSP dan security header.
// Situs ini statis (SSG), jadi nonce per-request tidak bisa dipakai tanpa memaksa dynamic rendering.
// Konsekuensinya script-src dan style-src butuh 'unsafe-inline' untuk script/style inline milik Next.
// 'unsafe-eval' hanya aktif di dev.
//
// Menambah slot iklan atau analytics: isi EXTRA_SOURCES di bawah, contoh
//   "script-src": ["https://pagead2.googlesyndication.com"],
//   "frame-src": ["https://googleads.g.doubleclick.net"],
//   "connect-src": ["https://www.google-analytics.com"],

import { adCspSources } from "./ad-sources.ts";

export type CspDirective =
  | "default-src"
  | "script-src"
  | "style-src"
  | "img-src"
  | "font-src"
  | "connect-src"
  | "frame-src"
  | "media-src";

export type CspSources = Partial<Record<CspDirective, string[]>>;

// Sumber iklan pihak ketiga hanya masuk CSP kalau ENABLE_AD_CSP=true saat build.
// Default tertutup: CSP ketat sampai pemilik memilih jaringan iklan.
function adSources(): CspSources {
  if (process.env.ENABLE_AD_CSP !== "true") return {};
  const ad = adCspSources();
  return {
    "script-src": ad.script,
    "frame-src": ad.frame,
    "img-src": ad.img,
    "connect-src": ad.connect,
  };
}

export const EXTRA_SOURCES: CspSources = adSources();

const BASE_SOURCES: Record<CspDirective, string[]> = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "'unsafe-inline'"],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "blob:"],
  "font-src": ["'self'", "data:"],
  "connect-src": ["'self'"],
  "frame-src": ["'none'"],
  "media-src": ["'self'"],
};

const FIXED_DIRECTIVES = [
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

export function buildCsp({
  dev,
  sources = EXTRA_SOURCES,
}: {
  dev: boolean;
  sources?: CspSources;
}): string {
  const parts = (Object.keys(BASE_SOURCES) as CspDirective[]).map((name) => {
    let list = [...BASE_SOURCES[name], ...(sources[name] ?? [])];
    if (name === "script-src" && dev) list.push("'unsafe-eval'");
    // 'none' tidak boleh bercampur dengan sumber lain
    if (list.includes("'none'") && list.length > 1) {
      list = list.filter((s) => s !== "'none'");
    }
    return `${name} ${list.join(" ")}`;
  });
  return [...parts, ...FIXED_DIRECTIVES].join("; ");
}

export function securityHeaders({ dev }: { dev: boolean }) {
  const headers = [
    { key: "Content-Security-Policy", value: buildCsp({ dev }) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
  ];
  if (!dev) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    });
  }
  return headers;
}
