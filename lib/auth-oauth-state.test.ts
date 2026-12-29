import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { generateGenericState, parseGenericState } from "better-auth/api";

const SECRET = "test-secret-that-is-at-least-32-characters-long";

type CookieJar = Map<string, { value: string; attributes: Record<string, unknown> }>;

// Minimal BetterAuth endpoint context for the state helpers. The database
// adapter and internalAdapter are intentionally absent: cookie-strategy OAuth
// state must never need a verification lookup.
const makeContext = (
  jar: CookieJar,
  options: { secure?: boolean; prefix?: string } = {}
) => {
  const secure = options.secure ?? true;
  const prefix = options.prefix ?? (secure ? "__Secure-" : "");
  const createAuthCookie = (name: string, overrideAttributes: Record<string, unknown> = {}) => ({
    name: `${prefix}better-auth.${name}`,
    attributes: {
      secure,
      sameSite: "lax",
      httpOnly: true,
      path: "/",
      ...overrideAttributes,
    },
  });

  return {
    context: {
      oauthConfig: { storeStateStrategy: "cookie" as const, skipStateCookieCheck: false },
      secretConfig: SECRET,
      secret: SECRET,
      createAuthCookie,
    },
    setCookie(name: string, value: string, attributes: Record<string, unknown>) {
      jar.set(name, { value, attributes });
    },
    getCookie(name: string) {
      return jar.get(name)?.value;
    },
  } as unknown as Parameters<typeof generateGenericState>[0];
};

describe("OAuth cookie state strategy", () => {
  test("stores encrypted state in a SameSite=Lax HttpOnly cookie without DB verification", async () => {
    const jar: CookieJar = new Map();
    const ctx = makeContext(jar);

    const stateData = {
      callbackURL: "/dashboard",
      codeVerifier: "verifier-123",
      expiresAt: Date.now() + 600_000,
    };
    const generated = await generateGenericState(ctx, stateData);

    assert.equal(generated.state.length, 32);
    const cookie = jar.get("__Secure-better-auth.oauth_state");
    assert.ok(cookie, "oauth_state cookie must be set");
    assert.equal(cookie.attributes.sameSite, "lax");
    assert.equal(cookie.attributes.secure, true);
    assert.equal(cookie.attributes.httpOnly, true);
    assert.equal(cookie.attributes.path, "/");
    assert.equal(cookie.attributes.maxAge, 600);
    assert.notEqual(cookie.value, generated.state, "cookie must be encrypted, not plain state");
  });

  test("verifies the state returned by Google against the encrypted cookie", async () => {
    const jar: CookieJar = new Map();
    const ctx = makeContext(jar);
    const generated = await generateGenericState(ctx, {
      callbackURL: "/dashboard",
      codeVerifier: "verifier-123",
      expiresAt: Date.now() + 600_000,
    });

    const parsed = await parseGenericState(ctx, generated.state);
    assert.equal(parsed.callbackURL, "/dashboard");
    assert.equal(parsed.codeVerifier, "verifier-123");
    assert.equal(parsed.oauthState, generated.state);
    assert.equal(jar.get("__Secure-better-auth.oauth_state")?.attributes.maxAge, 0, "cookie expired after parse");
  });

  test("rejects a missing, mismatched, tampered or expired state", async () => {
    const jar: CookieJar = new Map();
    const ctx = makeContext(jar);
    const generated = await generateGenericState(ctx, {
      callbackURL: "/dashboard",
      codeVerifier: "verifier-123",
      expiresAt: Date.now() + 600_000,
    });

    const original = jar.get("__Secure-better-auth.oauth_state")!.value;
    jar.delete("__Secure-better-auth.oauth_state");
    await assert.rejects(() => parseGenericState(ctx, generated.state), /auth state cookie not found/);

    jar.set("__Secure-better-auth.oauth_state", { value: original, attributes: {} });
    await assert.rejects(
      () => parseGenericState(ctx, "a-different-state-value"),
      /OAuth state parameter does not match stored state/
    );

    jar.set("__Secure-better-auth.oauth_state", { value: original + "tamper", attributes: {} });
    await assert.rejects(
      () => parseGenericState(ctx, generated.state),
      /Failed to decrypt or parse auth state/
    );

    const expiredJar: CookieJar = new Map();
    const expiredCtx = makeContext(expiredJar);
    const expired = await generateGenericState(expiredCtx, {
      callbackURL: "/dashboard",
      codeVerifier: "verifier-123",
      expiresAt: Date.now() - 1000,
    });
    await assert.rejects(() => parseGenericState(expiredCtx, expired.state), /request expired/);
  });

  test("normalizes auth config and keeps CSRF-safe cookie attributes", async () => {
    process.env.BETTER_AUTH_SECRET = SECRET;
    process.env.Google_Cloud_ID = "test-google-client-id";
    process.env.Google_Cloud_SECRET = "test-google-client-secret";
    process.env.BETTER_AUTH_URL = "https://krishihaat-c.vercel.app /";
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL = "https://krishihaat-c.vercel.app/";
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";

    const { authConfig, getBaseURL, getTrustedOrigins, getAllowedHosts } = await import(
      "./auth-config.ts"
    );
    assert.equal(getBaseURL(), "https://krishihaat-c.vercel.app");
    assert.equal(authConfig.account?.storeStateStrategy, "cookie");
    assert.equal(authConfig.basePath, "/api/auth");
    assert.deepEqual(getAllowedHosts(), ["krishihaat-c.vercel.app"]);
    assert.equal(typeof authConfig.baseURL, "object");
    assert.ok(authConfig.trustedOrigins?.includes("https://krishihaat-c.vercel.app"));
    assert.ok(
      getTrustedOrigins().every((origin) => origin === origin.trim() && !origin.endsWith("/")),
      "trusted origins must be normalized"
    );
    assert.equal(authConfig.advanced?.defaultCookieAttributes?.sameSite, "lax");
    assert.equal(authConfig.advanced?.defaultCookieAttributes?.httpOnly, true);
    assert.equal(authConfig.advanced?.defaultCookieAttributes?.secure, true);
    assert.equal("domain" in (authConfig.advanced?.defaultCookieAttributes ?? {}), false);
    assert.equal(authConfig.advanced?.useSecureCookies, true);
    assert.equal(authConfig.onAPIError?.errorURL, "/login");
    assert.ok(authConfig.socialProviders?.google?.clientId, "Google provider stays configured");
  });
});
