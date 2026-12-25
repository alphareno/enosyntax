// Jalankan terhadap server yang sudah hidup: SITE_TEST_URL=http://localhost:3300 pnpm test:site
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const base = process.env.SITE_TEST_URL;
const opts = { skip: base ? false : "SITE_TEST_URL tidak diset" };

function slugs(dir) {
  return readdirSync(new URL(`../src/data/${dir}/`, import.meta.url))
    .filter((f) => f !== "index.ts")
    .map((f) => readFileSync(new URL(`../src/data/${dir}/${f}`, import.meta.url), "utf8"))
    .map((s) => s.match(/^\s*slug:\s*"([^"]+)"/m)?.[1])
    .filter(Boolean);
}

test("sitemap berisi semua halaman", opts, async () => {
  const res = await fetch(`${base}/sitemap.xml`);
  assert.equal(res.status, 200);
  const xml = await res.text();
  for (const p of ["", "/concepts", "/algorithms", "/search"]) {
    assert.ok(xml.includes(`${p}</loc>`), `sitemap tanpa ${p || "/"}`);
  }
  const c = slugs("concepts");
  const a = slugs("algorithms");
  assert.ok(c.length > 0 && a.length > 0);
  for (const s of c) assert.ok(xml.includes(`/concepts/${s}</loc>`), s);
  for (const s of a) assert.ok(xml.includes(`/algorithms/${s}</loc>`), s);
  assert.equal(xml.match(/\/languages\/[a-z]+<\/loc>/g)?.length, 15);
  assert.ok(!xml.includes("/admin"));
});

test("robots menunjuk sitemap dan menutup /admin", opts, async () => {
  const txt = await (await fetch(`${base}/robots.txt`)).text();
  assert.match(txt, /Disallow: \/admin/);
  assert.match(txt, /Sitemap: .*\/sitemap\.xml/);
});

test("security header ada di response", opts, async () => {
  const res = await fetch(`${base}/`);
  for (const h of [
    "content-security-policy",
    "x-content-type-options",
    "referrer-policy",
    "x-frame-options",
    "permissions-policy",
  ]) {
    assert.ok(res.headers.get(h), h);
  }
  assert.equal(res.headers.get("x-powered-by"), null);
});

test("URL ngawur memberi 404 bermerek", opts, async () => {
  const res = await fetch(`${base}/tidak-ada-halaman`);
  assert.equal(res.status, 404);
  assert.match(await res.text(), /Page not found/);
});

test("meta OG, twitter, canonical ada di home", opts, async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:card"/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /property="og:image"/);
});
