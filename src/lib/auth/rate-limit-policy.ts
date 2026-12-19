export const LIMITS = {
  /** kegagalan per IP dalam jendela */
  ip: 20,
  /** kegagalan per akun dalam jendela */
  account: 5,
  windowSeconds: 15 * 60,
} as const;

export function evaluateLimits(counts: {
  ipFailures: number;
  accountFailures: number;
}): { allowed: boolean; retryAfterSeconds?: number } {
  if (
    counts.ipFailures >= LIMITS.ip ||
    counts.accountFailures >= LIMITS.account
  ) {
    return { allowed: false, retryAfterSeconds: LIMITS.windowSeconds };
  }
  return { allowed: true };
}
