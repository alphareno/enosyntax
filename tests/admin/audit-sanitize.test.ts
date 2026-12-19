import { describe, expect, it } from "vitest";
import { sanitizeMeta } from "../../src/lib/audit-sanitize.ts";

describe("audit sanitize", () => {
  it("membuang kunci sensitif secara rekursif dan memotong string panjang", () => {
    const out = sanitizeMeta({
      email: "a@b.c",
      password: "x",
      nested: { sessionToken: "t", ok: 1, apiSecret: "s" },
      long: "y".repeat(1000),
    });
    expect(out).toEqual({ email: "a@b.c", nested: { ok: 1 }, long: "y".repeat(300) + "..." });
  });
});
