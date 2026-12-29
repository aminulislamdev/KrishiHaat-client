import type { BetterAuthOptions } from "better-auth";

export const DB_NAME = "krishihat";
export const PRODUCTION_WEB_URL = "https://krishihaat-c.vercel.app";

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

export const getBaseURL = (): string =>
  normalizeOrigin(process.env.BETTER_AUTH_URL) ?? PRODUCTION_WEB_URL;

export const shouldUseSecureCookies = (): boolean => process.env.NODE_ENV === "production";

export const authConfig = {
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: {
    allowedHosts: getAllowedHosts(),
    fallback: getBaseURL(),
  },
  basePath: "/api/auth",
  trustedOrigins: getTrustedOrigins(),
  account: {
    storeStateStrategy: "cookie",
  },
  advanced: {
    trustedProxyHeaders: true,
    useSecureCookies: shouldUseSecureCookies(),
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: shouldUseSecureCookies(),
      httpOnly: true,
      path: "/",
    },
  },
  onAPIError: {
    errorURL: "/login",
  },
  emailAndPassword: {
    enabled: true,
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
      clientId: process.env.GOOGLE_CLIENT_ID ?? process.env.Google_Cloud_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? process.env.Google_Cloud_SECRET ?? "",
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user" },
      phone: { type: "string", required: false },
      district: { type: "string", required: false },
      address: { type: "string", required: false },
      farmName: { type: "string", required: false },
      isVerified: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = user.role === "operator" ? "operator" : "user";
          return { data: { ...user, role } };
        },
      },
    },
  },
} satisfies BetterAuthOptions;