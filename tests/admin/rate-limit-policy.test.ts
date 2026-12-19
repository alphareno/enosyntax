import { describe, expect, it } from "vitest";
import { evaluateLimits, LIMITS } from "../../src/lib/auth/rate-limit-policy.ts";

describe("rate limit policy", () => {
  it("mengizinkan di bawah batas", () => {
    expect(evaluateLimits({ ipFailures: 0, accountFailures: 0 }).allowed).toBe(true);
    expect(
      evaluateLimits({ ipFailures: LIMITS.ip - 1, accountFailures: LIMITS.account - 1 }).allowed,
    ).toBe(true);
  });
  it("memblokir bila akun mencapai batas", () => {
    const r = evaluateLimits({ ipFailures: 0, accountFailures: LIMITS.account });
    expect(r.allowed).toBe(false);
    expect(r.retryAfterSeconds).toBe(LIMITS.windowSeconds);
  });
  it("memblokir bila IP mencapai batas", () => {
    expect(evaluateLimits({ ipFailures: LIMITS.ip, accountFailures: 0 }).allowed).toBe(false);
  });
});
