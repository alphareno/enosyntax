import { describe, expect, it } from "vitest";
import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
} from "../../src/lib/auth/password.ts";

describe("password", () => {
  it("hash punya format scrypt dan salt berbeda tiap panggilan", async () => {
    const a = await hashPassword("correct horse battery");
    const b = await hashPassword("correct horse battery");
    expect(a.startsWith("scrypt$")).toBe(true);
    expect(a).not.toBe(b);
  });
  it("verifikasi benar dan salah", async () => {
    const h = await hashPassword("correct horse battery");
    expect(await verifyPassword("correct horse battery", h)).toBe(true);
    expect(await verifyPassword("wrong horse battery!", h)).toBe(false);
  });
  it("menolak hash rusak atau parameter berbahaya tanpa melempar", async () => {
    expect(await verifyPassword("x", "")).toBe(false);
    expect(await verifyPassword("x", "scrypt$1$1$1$a$b")).toBe(false);
    expect(await verifyPassword("x", "scrypt$99999999$8$1$AAAA$AAAA")).toBe(false);
    expect(await verifyPassword("x", "bcrypt$abc")).toBe(false);
  });
  it("aturan kekuatan password", () => {
    expect(validatePasswordStrength("short")).not.toBeNull();
    expect(validatePasswordStrength("a".repeat(129))).not.toBeNull();
    expect(validatePasswordStrength("aaaaaaaaaaaa")).not.toBeNull();
    expect(validatePasswordStrength("correct horse battery")).toBeNull();
  });
});
