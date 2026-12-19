import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const COOKIES = ["__Host-es_session", "es_session"];

/**
 * Hanya pemeriksaan optimistis untuk /admin: redirect cepat bila tidak ada cookie
 * dan header keamanan. Otorisasi sebenarnya ada di requireUser() (DAL).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login";
  const hasCookie = COOKIES.some((c) => request.cookies.has(c));

  if (!isLogin && !hasCookie) {
    const res = NextResponse.redirect(new URL("/admin/login", request.url));
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  const res = NextResponse.next();
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "same-origin");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
