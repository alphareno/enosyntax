import { describe, expect, it } from "vitest";
import {
  slotInputSchema,
  isSlotLive,
  decideRender,
  SLOT_IDS,
  defaultSlot,
} from "../../src/lib/ads/schema.ts";
import { isAllowedScriptSrc, adCspSources } from "../../src/lib/ad-sources.ts";

const base = { enabled: true, width: 728, height: 90, startsAt: null, endsAt: null };

describe("slot schema", () => {
  it("menerima tiap provider yang valid", () => {
    expect(slotInputSchema.safeParse({ ...base, config: { provider: "placeholder" } }).success).toBe(true);
    expect(
      slotInputSchema.safeParse({
        ...base,
        config: { provider: "house", title: "Donasi", body: "Bantu kami", ctaLabel: "Donasi", href: "https://example.com/donate" },
      }).success,
    ).toBe(true);
    expect(
      slotInputSchema.safeParse({
        ...base,
        config: { provider: "adsense", publisherId: "ca-pub-1234567890123456", slotId: "1234567890" },
      }).success,
    ).toBe(true);
  });
  it("menolak href berbahaya", () => {
    for (const href of ["javascript:alert(1)", "http://example.com", "//evil.test", "data:text/html,x"]) {
      const r = slotInputSchema.safeParse({
        ...base,
        config: { provider: "house", title: "t", body: "", ctaLabel: "go", href },
      });
      expect(r.success, href).toBe(false);
    }
  });
  it("menerima path internal untuk house ad", () => {
    const r = slotInputSchema.safeParse({
      ...base,
      config: { provider: "house", title: "t", body: "", ctaLabel: "go", href: "/concepts" },
    });
    expect(r.success).toBe(true);
  });
  it("menolak publisher id dan slot id yang janggal", () => {
    expect(
      slotInputSchema.safeParse({ ...base, config: { provider: "adsense", publisherId: "x\"><script>", slotId: "1" } }).success,
    ).toBe(false);
  });
  it("script generik: host harus allowlist, https saja, atribut data-* saja", () => {
    const ok = {
      provider: "script",
      src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js",
      attrs: [{ name: "data-ad-client", value: "ca-pub-1" }],
    };
    expect(slotInputSchema.safeParse({ ...base, config: ok }).success).toBe(true);
    expect(slotInputSchema.safeParse({ ...base, config: { ...ok, src: "https://evil.test/a.js" } }).success).toBe(false);
    expect(slotInputSchema.safeParse({ ...base, config: { ...ok, src: "http://pagead2.googlesyndication.com/a.js" } }).success).toBe(false);
    expect(
      slotInputSchema.safeParse({ ...base, config: { ...ok, attrs: [{ name: "onload", value: "x" }] } }).success,
    ).toBe(false);
  });
  it("ukuran dan jadwal dibatasi", () => {
    expect(slotInputSchema.safeParse({ ...base, width: 0, config: { provider: "placeholder" } }).success).toBe(false);
    expect(slotInputSchema.safeParse({ ...base, height: 5000, config: { provider: "placeholder" } }).success).toBe(false);
    expect(
      slotInputSchema.safeParse({
        ...base,
        startsAt: new Date("2030-01-02"),
        endsAt: new Date("2030-01-01"),
        config: { provider: "placeholder" },
      }).success,
    ).toBe(false);
  });
});

describe("jadwal dan render", () => {
  const now = new Date("2030-06-01T00:00:00Z");
  it("isSlotLive menghormati enabled dan jendela jadwal", () => {
    const s = { ...defaultSlot("footer"), enabled: true };
    expect(isSlotLive(s, now)).toBe(true);
    expect(isSlotLive({ ...s, enabled: false }, now)).toBe(false);
    expect(isSlotLive({ ...s, startsAt: new Date("2030-07-01") }, now)).toBe(false);
    expect(isSlotLive({ ...s, endsAt: new Date("2030-05-01") }, now)).toBe(false);
  });
  it("default mati di production, placeholder terlihat di dev", () => {
    const s = defaultSlot("sidebar");
    expect(decideRender(s, now, { dev: false })).toBe("none");
    expect(decideRender(s, now, { dev: true })).toBe("placeholder");
  });
  it("slot aktif dirender sesuai provider", () => {
    const s = { ...defaultSlot("sidebar"), enabled: true };
    expect(decideRender(s, now, { dev: false })).toBe("placeholder");
    expect(
      decideRender(
        { ...s, config: { provider: "house", title: "t", body: "", ctaLabel: "go", href: "/x" } },
        now,
        { dev: false },
      ),
    ).toBe("house");
  });
  it("semua id slot punya default", () => {
    for (const id of SLOT_IDS) expect(defaultSlot(id).id).toBe(id);
  });
});

describe("ad-sources", () => {
  it("allowlist host", () => {
    expect(isAllowedScriptSrc("https://pagead2.googlesyndication.com/x.js")).toBe(true);
    expect(isAllowedScriptSrc("https://evil.test/x.js")).toBe(false);
    expect(isAllowedScriptSrc("https://evil.test/x.js", "evil.test")).toBe(true);
    expect(isAllowedScriptSrc("not a url")).toBe(false);
  });
  it("menyediakan sumber CSP", () => {
    const s = adCspSources();
    expect(s.script).toContain("https://pagead2.googlesyndication.com");
    expect(s.frame.length).toBeGreaterThan(0);
  });
});
