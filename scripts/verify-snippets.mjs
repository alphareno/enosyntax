// Verifikasi snippet per bahasa lewat Docker. Hanya compile atau syntax check,
// container jalan dengan --network none, batas memory, dan timeout.
// Pakai: npm run verify:snippets [-- --lang go,rust] [--keep]
import "./lib/ts-loader.mjs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LANGS } from "./lib/verify-langs.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const argVal = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const only = argVal("--lang")?.split(",");
const keep = args.includes("--keep");
const PAR = { kotlin: 3, csharp: 3, swift: 3 };

const { concepts, algorithms, languages } = await import("../src/data/index.ts");
const overrides = JSON.parse(fs.readFileSync(path.join(root, "scripts/verify-overrides.json"), "utf-8"));
const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);

const all = [
  ...concepts.map((i) => ({ item: i, kind: "concept" })),
  ...algorithms.map((i) => ({ item: i, kind: "algorithm" })),
].flatMap(({ item, kind }) =>
  item.examples.map((ex) => ({ slug: item.slug, kind, language: ex.language, code: ex.code })),
);

const docker = (a, opts = {}) => spawnSync("docker", a, { encoding: "utf-8", maxBuffer: 64 * 1024 * 1024, ...opts });
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "enosyntax-verify-"));
const nodeModules = fs.realpathSync(path.join(root, "node_modules"));

const ONE = `#!/bin/sh
id=$1
for v in /work/$id/v*; do
  cd "$v" || continue
  if timeout 240 sh /drv/check.sh > log 2>&1; then echo "ok $(basename $v)" > /work/$id/result; exit 0; fi
done
echo fail > /work/$id/result
`;

const results = [];
const toolchains = {};

for (const langId of languages.map((l) => l.id)) {
  if (only && !only.includes(langId)) continue;
  const cfg = LANGS[langId];
  const snippets = all.filter((s) => s.language === langId);
  const dir = path.join(tmpRoot, langId);
  const work = path.join(dir, "work");
  const drv = path.join(dir, "drv");
  fs.mkdirSync(work, { recursive: true });
  fs.mkdirSync(drv, { recursive: true });
  fs.writeFileSync(path.join(drv, "one.sh"), ONE);
  fs.writeFileSync(path.join(drv, "check.sh"), `${cfg.setup ?? ""}\n${cfg.check}\n`);

  for (const f of cfg.driverFiles ?? []) fs.copyFileSync(path.join(root, "scripts/lib", f), path.join(drv, f));

  const jobs = [];
  snippets.forEach((s, idx) => {
    const ov = overrides[`${s.slug}/${langId}`] ?? {};
    const base = { slug: s.slug, kind: s.kind, language: langId, level: cfg.level, codeHash: hash(s.code), ...(ov.decl || ov.stmt ? { stubbed: true } : {}) };
    if (ov.exclude) { results.push({ ...base, status: "excluded", reason: ov.exclude }); return; }
    const variants = cfg.variants(s.code, ov);
    variants.forEach((variant, k) => {
      const vd = path.join(work, String(idx), `v${k}`);
      fs.mkdirSync(vd, { recursive: true });
      for (const [name, content] of Object.entries(variant.files)) fs.writeFileSync(path.join(vd, name), content);
    });
    jobs.push({ idx, base, variants, ov });
  });
  if (jobs.length === 0) continue;

  console.log(`[${langId}] ${jobs.length} snippet di ${cfg.image}`);
  if (cfg.dockerfile && docker(["image", "inspect", cfg.image]).status !== 0) {
    console.log(`[${langId}] build image ${cfg.image}`);
    docker(["build", "-q", "-t", cfg.image, "-f", path.join(root, cfg.dockerfile), path.join(root, "scripts/docker")]);
  }
  const name = `enosyntax-verify-${langId}`;
  const mounts = ["-v", `${work}:/work`, "-v", `${drv}:/drv:ro`];
  if (cfg.mountNodeModules) mounts.push("-v", `${nodeModules}:/nm:ro`);
  const par = String(PAR[langId] ?? 4);
  const run = docker([
    "run", "--rm", "--name", name, "--network", "none", "--memory", "6g", "--cpus", "4", "--pids-limit", "2048",
    "--entrypoint", "sh", ...mounts, cfg.image,
    "-c", `(${cfg.version}) > /work/_version 2>&1; ${cfg.prepare ?? "true"}; ls /work | grep -v '^_' | xargs -P ${par} -n1 sh /drv/one.sh`,
  ], { timeout: 30 * 60 * 1000 });
  if (run.status !== 0) console.error(`[${langId}] docker exit ${run.status}: ${(run.stderr || "").slice(0, 400)}`);

  const verFile = path.join(work, "_version");
  toolchains[langId] = {
    image: cfg.image,
    level: cfg.level,
    version: fs.existsSync(verFile) ? fs.readFileSync(verFile, "utf-8").trim().split("\n").pop() : "unknown",
  };
  const imageId = docker(["image", "inspect", cfg.image, "--format", "{{index .RepoDigests 0}}"]).stdout?.trim();
  if (imageId) toolchains[langId].digest = imageId;

  for (const { idx, base, variants } of jobs) {
    const resFile = path.join(work, String(idx), "result");
    const res = fs.existsSync(resFile) ? fs.readFileSync(resFile, "utf-8").trim() : "fail";
    if (res.startsWith("ok")) {
      const k = Number(res.split(" ")[1].slice(1));
      results.push({ ...base, status: "verified", variant: variants[k].name });
    } else {
      // Log wrapper utama (split) paling informatif; kalau tidak ada pakai variant pertama.
      let pick = variants.findIndex((x) => x.name === "wrapped:split");
      if (pick < 0) pick = 0;
      const f = path.join(work, String(idx), `v${pick}`, "log");
      const log = fs.existsSync(f) ? fs.readFileSync(f, "utf-8").trim() : "";
      results.push({ ...base, status: "failed", error: (log || "tidak ada output").slice(0, 700) });
    }
  }
  const mine = results.filter((r) => r.language === langId);
  console.log(`[${langId}] verified=${mine.filter((r) => r.status === "verified").length} failed=${mine.filter((r) => r.status === "failed").length} excluded=${mine.filter((r) => r.status === "excluded").length}`);
}

if (!keep) fs.rmSync(tmpRoot, { recursive: true, force: true });
else console.log(`work dir: ${tmpRoot}`);

const order = new Map(languages.map((l, i) => [l.id, i]));
results.sort((a, b) => order.get(a.language) - order.get(b.language) || a.slug.localeCompare(b.slug));

const reportPath = path.join(root, "scripts/verification-report.json");
let merged = results;
let mergedTools = toolchains;
if (only && fs.existsSync(reportPath)) {
  const prev = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
  merged = [...prev.snippets.filter((r) => !only.includes(r.language)), ...results];
  merged.sort((a, b) => order.get(a.language) - order.get(b.language) || a.slug.localeCompare(b.slug));
  mergedTools = { ...prev.toolchains, ...toolchains };
}
const count = (st) => merged.filter((r) => r.status === st).length;
const report = {
  generatedAt: new Date().toISOString(),
  summary: { total: merged.length, verified: count("verified"), failed: count("failed"), excluded: count("excluded") },
  toolchains: mergedTools,
  snippets: merged,
};
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);

// ---- docs/content-verification.md ----
const L = (id) => languages.find((l) => l.id === id)?.name ?? id;
const md = [];
md.push("# Verifikasi snippet", "");
md.push("Laporan dibuat oleh `npm run verify:snippets` (script: `scripts/verify-snippets.mjs`). Data mesin ada di `scripts/verification-report.json`.", "");
md.push("Metode: tiap bahasa dicek dalam satu container resmi (`--network none`, memory 6g, timeout per snippet). Kode snippet tidak dijalankan, hanya compile, type check, atau syntax check. Level `compile` berarti type check penuh oleh compiler, `syntax` berarti parser saja (JS, Python, Ruby, PHP, Bash).", "");
md.push("Fragmen yang tidak berdiri sendiri dibungkus otomatis (kolom Wrapper): `as-is` dicek apa adanya, `wrapped:*` dimasukkan ke main/class/contract dengan import standar ditambahkan. Artinya snippet verified tetap boleh tanpa boilerplate di halaman, selama isinya valid di dalam wrapper.", "");
const stubbed = merged.filter((r) => r.stubbed).length;
md.push(`Snippet dengan stub (identifier ilustratif yang dideklarasikan di wrapper, lihat scripts/verify-overrides.json): ${stubbed}.`, "");
md.push(`Total: ${report.summary.total}. Verified: ${report.summary.verified}. Failed: ${report.summary.failed}. Excluded: ${report.summary.excluded}.`, "");
md.push("## Per bahasa", "", "| Bahasa | Level | Image | Versi | Verified | Failed | Excluded | as-is | wrapped |", "|---|---|---|---|---|---|---|---|---|");
for (const lang of languages) {
  const rs = merged.filter((r) => r.language === lang.id);
  const t = mergedTools[lang.id] ?? {};
  const v = rs.filter((r) => r.status === "verified");
  md.push(`| ${lang.name} | ${t.level ?? ""} | ${t.image ?? ""} | ${t.version ?? ""} | ${v.length} | ${rs.filter((r) => r.status === "failed").length} | ${rs.filter((r) => r.status === "excluded").length} | ${v.filter((r) => r.variant === "as-is").length} | ${v.filter((r) => r.variant !== "as-is").length} |`);
}
const failed = merged.filter((r) => r.status === "failed");
if (failed.length) {
  md.push("", "## Failed", "");
  for (const r of failed) md.push(`- ${r.slug} (${L(r.language)}): \`${r.error.split("\n")[0].slice(0, 200)}\``);
}
const excluded = merged.filter((r) => r.status === "excluded");
md.push("", "## Pengecualian", "");
if (excluded.length === 0) md.push("Tidak ada.");
for (const r of excluded) md.push(`- ${r.slug} (${L(r.language)}): ${r.reason}`);
const notesFile = path.join(root, "scripts/verify-notes.md");
if (fs.existsSync(notesFile)) md.push("", fs.readFileSync(notesFile, "utf-8").trim(), "");
fs.writeFileSync(path.join(root, "docs/content-verification.md"), md.join("\n"));

console.log(`\nverified=${report.summary.verified} failed=${report.summary.failed} excluded=${report.summary.excluded} dari ${report.summary.total}`);
process.exit(report.summary.failed > 0 ? 1 : 0);
