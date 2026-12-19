/**
 * IP klien dari header proxy. Hanya aman di belakang proxy tepercaya (Vercel
 * menimpa header ini). Tanpa proxy, nilainya bisa dipalsukan, jadi rate limit per
 * akun tetap menjadi pagar utama.
 */
export function getClientIp(headers: Headers): string {
  const raw =
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0] ??
    "";
  const ip = raw.trim();
  if (!ip || ip.length > 64) return "unknown";
  return ip;
}
