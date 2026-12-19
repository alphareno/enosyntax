import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { buildCsp, securityHeaders } from "../src/lib/csp.ts";

test("CSP produksi tanpa unsafe-eval, dev boleh", () => {
  const prod = buildCsp({ dev: false });
  assert.ok(!prod.includes("'unsafe-eval'"));
  assert.ok(buildCsp({ dev: true }).includes("'unsafe-eval'"));
});

test("CSP memuat direktif dasar", () => {
  const csp = buildCsp({ dev: false });
  for (const d of [
    "default-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ]) {
    assert.ok(csp.includes(d), d);
  }
});

test("sumber tambahan masuk ke direktif yang benar", () => {
  const csp = buildCsp({
    dev: false,
    sources: { "script-src": ["https://ads.example.com"] },
  });
  assert.match(csp, /script-src [^;]*https:\/\/ads\.example\.com/);
});

test("securityHeaders berisi header wajib", () => {
  const h = Object.fromEntries(
    securityHeaders({ dev: false }).map((x) => [x.key, x.value]),
  );
  assert.equal(h["X-Content-Type-Options"], "nosniff");
  assert.equal(h["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.equal(h["X-Frame-Options"], "DENY");
  assert.ok(h["Permissions-Policy"]);
  assert.ok(h["Content-Security-Policy"]);
  assert.match(h["Strict-Transport-Security"], /max-age=\d+/);
});

test("HSTS tidak dikirim di dev", () => {
  const keys = securityHeaders({ dev: true }).map((x) => x.key);
  assert.ok(!keys.includes("Strict-Transport-Security"));
});

test("next.config mematikan X-Powered-By dan memasang headers", () => {
  const cfg = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  assert.match(cfg, /poweredByHeader:\s*false/);
  assert.match(cfg, /securityHeaders\(/);
});

test("sumber iklan tidak masuk CSP tanpa ENABLE_AD_CSP", () => {
  const csp = buildCsp({ dev: false });
  assert.ok(!csp.includes("googlesyndication"));
});

test("ENABLE_AD_CSP=true menambah sumber iklan ke CSP", async () => {
  process.env.ENABLE_AD_CSP = "true";
  const mod = await import("../src/lib/csp.ts?ads=on");
  delete process.env.ENABLE_AD_CSP;
  const csp = mod.buildCsp({ dev: false });
  assert.match(csp, /script-src [^;]*https:\/\/pagead2\.googlesyndication\.com/);
  assert.match(csp, /frame-src [^;]*https:\/\/googleads\.g\.doubleclick\.net/);
});
