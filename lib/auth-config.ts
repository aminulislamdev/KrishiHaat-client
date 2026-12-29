import type { BetterAuthOptions } from "better-auth";

// Must match DB_NAME in the Express API (api/src/config/db.ts),
// so both apps read and write the same database.
export const DB_NAME = "krishihat";

// The deployed web app. Always trusted, whatever BETTER_AUTH_URL says.
export const PRODUCTION_WEB_URL = "https://krishihaat-c.vercel.app";

// Env values copied from dashboards often carry a trailing slash or space.
// Normalize them so they never leak into the Google redirect URI, trusted
// origins, or the secure-cookie decision.
export const normalizeOrigin = (value: string | undefined): string | undefined => {
  const normalized = value?.trim().replace(/[\s/]+$/, "");
  return normalized || undefined;
};

const hostOf = (origin: string | undefined): string | undefined => {
  if (!origin) return undefined;
  try {
    return new URL(origin).host.toLowerCase() || undefined;
  } catch {
    return undefined;
  }
};

// Hosts allowed to act as the auth origin. No wildcards: a spoofed Host header
// must never be able to redirect Google's OAuth callback to another domain.
export const getAllowedHosts = (): string[] =>
  Array.from(
    new Set(
      [
        hostOf(PRODUCTION_WEB_URL),
        hostOf(normalizeOrigin(process.env.BETTER_AUTH_URL)),
        hostOf(normalizeOrigin(process.env.NEXT_PUBLIC_BETTER_AUTH_URL)),
        ...(process.env.NODE_ENV !== "production"
          ? ["localhost:3000", "127.0.0.1:3000"]
          : []),
      ].filter((host): host is string => Boolean(host))
    )
  );

// Origins BetterAuth accepts for auth requests (login, signup, reset...).
// localhost is only trusted outside production, so a deployed build
// never accepts requests from a developer machine.
export const getTrustedOrigins = (): string[] => {
  const candidates = [
    normalizeOrigin(process.env.BETTER_AUTH_URL),
    normalizeOrigin(process.env.NEXT_PUBLIC_BETTER_AUTH_URL),
    PRODUCTION_WEB_URL,
    ...getAllowedHosts().map((host) => `https://${host}`),
    ...(process.env.NODE_ENV !== "production"
      ? ["http://localhost:3000", "http://127.0.0.1:3000"]
      : []),
  ];
  return Array.from(
    new Set(
      candidates.map((origin) => normalizeOrigin(origin)).filter((origin): origin is string => Boolean(origin))
    )
  );
};

// The public URL of this app, used when no request host is available.
export const getBaseURL = (): string =>
  normalizeOrigin(process.env.BETTER_AUTH_URL) ?? PRODUCTION_WEB_URL;

// Keep the __Secure- cookie prefix and the Secure flag in sync with the
// protocol actually used by the app: HTTPS in production, HTTP in local dev.
// Browsers reject __Secure- cookies on plain HTTP, which breaks OAuth state.
export const shouldUseSecureCookies = (): boolean => process.env.NODE_ENV === "production";

// Shared BetterAuth options, kept free of the database adapter so the
// OAuth/cookie/origin configuration can be unit-tested without Mongo.
export const authConfig = {
  secret: process.env.BETTER_AUTH_SECRET,
  // Derive the auth origin from the incoming request (strict allowlist), so
  // local dev gets http://localhost:3000 and production gets
  // https://krishihaat-c.vercel.app. A fixed BETTER_AUTH_URL pointing at
  // production while developing locally would send Google's callback and the
  // OAuth state cookie to the wrong origin.
  baseURL: {
    allowedHosts: getAllowedHosts(),
    fallback: getBaseURL(),
  },
  basePath: "/api/auth",
  trustedOrigins: getTrustedOrigins(),
  // Store the OAuth state + PKCE payload in an encrypted, HttpOnly, short-lived
  // cookie instead of a one-time `verification` document in MongoDB. The cookie
  // is encrypted with BETTER_AUTH_SECRET, compared against the callback `state`
  // and its expiry, and cleared after use - CSRF and OAuth state verification
  // stay enabled, while callbacks no longer depend on a volatile single-use DB
  // record across Vercel serverless instances, refreshes, or clean browsers.
  account: {
    storeStateStrategy: "cookie",
  },
  advanced: {
    // Vercel exposes the public host/proto via x-forwarded-* headers; they are
    // validated and still checked against allowedHosts.
    trustedProxyHeaders: true,
    useSecureCookies: shouldUseSecureCookies(),
    // The OAuth callback is a top-level GET from Google. SameSite=Lax sends
    // the state cookie on that navigation; Strict would hide it and break
    // the flow. No Domain attribute keeps the cookie host-only for this origin.
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: shouldUseSecureCookies(),
      httpOnly: true,
      path: "/",
    },
  },
  onAPIError: {
    // Failed auth callbacks land on the login page with ?error=... instead of
    // a non-existent /error route, so the user can retry sign-in.
    errorURL: "/login",
  },
  emailAndPassword: {
    enabled: true,
    // BetterAuth needs a way to deliver the reset link. No mail provider is
    // configured in this project yet, so development prints the real link in
    // the Next.js console. In production nothing is sent - the forgot-password
    // page says so instead of pretending an email went out.
    sendResetPassword: async ({ user, url }) => {
      if (process.env.NODE_ENV === "production") {
        console.warn(
          `[auth] Password reset requested for ${user.email}, but no email provider is configured - no email was sent.`
        );
        return;
      }
      console.log(`[auth] Password reset for ${user.email}: ${url}`);
    },
  },
  socialProviders: {
    google: {
      // .env stores these as Google_Cloud_ID / Google_Cloud_SECRET,
      // so we accept the standard names first and fall back to the old ones.
      clientId: process.env.GOOGLE_CLIENT_ID ?? process.env.Google_Cloud_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? process.env.Google_Cloud_SECRET ?? "",
    },
  },
  user: {
    // The same extra fields the Express API and the client expect.
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user" },
      phone: { type: "string", required: false },
      district: { type: "string", required: false },
      address: { type: "string", required: false },
      farmName: { type: "string", required: false },
      // input: false means clients can never send this -
      // only the admin API sets it.
      isVerified: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // BR-10: registration may only create buyers or operators.
        // Anything else (for example a forged role: "admin") becomes "user".
        before: async (user) => {
          const role = user.role === "operator" ? "operator" : "user";
          return { data: { ...user, role } };
        },
      },
    },
  },
} satisfies BetterAuthOptions;
