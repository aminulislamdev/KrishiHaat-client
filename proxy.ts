import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Next 16 calls middleware "proxy". This is an OPTIMISTIC guard only:
// it checks that a BetterAuth session cookie exists, so a visitor is sent
// to login before a private page renders. The dashboard layout still
// verifies the session and role against the server. This never replaces it.

const PRIVATE_PATHS = ["/dashboard", "/payment"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isPrivate = PRIVATE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
  if (!isPrivate) return NextResponse.next();

  // Cookie names differ between http and https (the `__Secure-` prefix),
  // so match the suffix instead of one exact name.
  const hasSessionCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.includes("session_token"));

  if (hasSessionCookie) return NextResponse.next();

  // Keep the full target (query string included) for after login.
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", pathname + search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/dashboard/:path*", "/payment/:path*"],
};
