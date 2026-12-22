import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// The API the pages talk to (same fallback as lib/apiFetch.ts).
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://krishi-s.vercel.app/api";

// /batches/<id> exactly - not the list and not sub-pages.
const BATCH_DETAIL_PATH = /^\/batches\/([^/]+)\/?$/;
const OBJECT_ID = /^[a-f0-9]{24}$/i;

const PRIVATE_PATHS = ["/dashboard", "/payment"];

// A real 404 for a batch that does not exist.
// Once the page starts streaming, notFound() can only swap the UI while the
// status stays 200 (Next.js documents this for cacheComponents/PPR), so the
// existence decision has to happen before rendering. The rewrite is internal:
// the browser URL stays the batch URL and the not-found UI is rendered.
const batchNotFound = (request: NextRequest) =>
  NextResponse.rewrite(new URL("/_batch-not-found", request.url), { status: 404 });

// Next 16 calls middleware "proxy". The dashboard/payment part is an OPTIMISTIC
// guard only: it checks that a BetterAuth session cookie exists, so a visitor
// is sent to login before a private page renders. The dashboard layout still
// verifies the session and role against the server. This never replaces it.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // ---- Real 404 status for unknown batch details ----
  const batchMatch = pathname.match(BATCH_DETAIL_PATH);
  if (batchMatch && (request.method === "GET" || request.method === "HEAD")) {
    const id = decodeURIComponent(batchMatch[1]);

    // A malformed id can never be a real batch - no API call needed.
    if (!OBJECT_ID.test(id)) return batchNotFound(request);

    try {
      const response = await fetch(`${API_URL}/batches/${id}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      // Only a confirmed 404 becomes a 404. An API outage or 5xx falls
      // through to the page, which shows its own error state instead of
      // pretending the batch does not exist.
      if (response.status === 404) return batchNotFound(request);
    } catch {
      // API unreachable - let the page handle the error.
    }
  }

  // ---- Optimistic guard for private pages ----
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
  matcher: ["/dashboard/:path*", "/payment/:path*", "/batches/:path*"],
};
