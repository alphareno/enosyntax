import { createHash, randomBytes } from "node:crypto";

/** Token sesi acak 256 bit, base64url. Hanya hash-nya yang masuk DB. */
export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Hash untuk kunci rate limit supaya IP dan email tidak tersimpan mentah. */
export function hashKey(value: string): string {
  return createHash("sha256").update(`rl:${value}`).digest("hex");
}
