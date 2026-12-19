import { describe, expect, it } from "vitest";
import { newToken, hashToken } from "../../src/lib/auth/tokens.ts";
import { isSameOrigin } from "../../src/lib/auth/csrf.ts";
import { getClientIp } from "../../src/lib/auth/client-ip.ts";

describe("tokens", () => {
  it("token acak, panjang cukup, hash deterministik dan beda dari token", () => {
    const a = newToken();
    const b = newToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(hashToken(a)).toBe(hashToken(a));
    expect(hashToken(a)).not.toBe(a);
    expect(hashToken(a)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("csrf origin check", () => {
  it("menerima origin yang sama dengan host", () => {
    expect(isSameOrigin("http://localhost:3200", "localhost:3200")).toBe(true);
    expect(isSameOrigin("https://enosyntax.dev", "enosyntax.dev")).toBe(true);
  });
  it("menolak origin lain, kosong, atau rusak", () => {
    expect(isSameOrigin("https://evil.test", "enosyntax.dev")).toBe(false);
    expect(isSameOrigin(null, "enosyntax.dev")).toBe(false);
    expect(isSameOrigin("null", "enosyntax.dev")).toBe(false);
    expect(isSameOrigin("not a url", "enosyntax.dev")).toBe(false);
    expect(isSameOrigin("https://enosyntax.dev.evil.test", "enosyntax.dev")).toBe(false);
    expect(isSameOrigin("https://enosyntax.dev", null)).toBe(false);
  });
});

describe("client ip", () => {
  it("memakai x-real-ip lalu x-forwarded-for pertama, selain itu unknown", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "1.2.3.4" }))).toBe("1.2.3.4");
    expect(getClientIp(new Headers({ "x-forwarded-for": "5.6.7.8, 9.9.9.9" }))).toBe("5.6.7.8");
    expect(getClientIp(new Headers())).toBe("unknown");
    expect(getClientIp(new Headers({ "x-real-ip": "x".repeat(200) }))).toBe("unknown");
  });
});
