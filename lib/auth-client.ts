import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

// Auth is always same-origin (/api/auth/*). In the browser, use the actual
// origin so production, Vercel previews and localhost each call their own
// server: sending auth requests to a different origin would make the OAuth
// state cookie third-party and get it dropped (especially in Incognito).
// The env value only covers SSR / build-time clients.
const authBaseURL =
  typeof window !== "undefined"
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "https://krishihaat-c.vercel.app");

// BetterAuth client for the Next.js app.
// The additionalFields tell TypeScript about our extra user fields
// (the same ones the server stores in MongoDB).
export const authClient = createAuthClient({
  baseURL: authBaseURL,
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string" },
        phone: { type: "string", required: false },
        district: { type: "string", required: false },
        address: { type: "string", required: false },
        farmName: { type: "string", required: false },
        // Never accepted from the client - only an admin sets this.
        isVerified: { type: "boolean", input: false },
      },
    }),
  ],
});

// ---- JWT helpers ----
// The Express API expects: Authorization: Bearer <token>.
// We keep the token in localStorage for simplicity (the API layer reads it).
const TOKEN_KEY = "krishihat_token";

export const getToken = (): string | null => {
  // localStorage only exists in the browser, never during server rendering.
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string): void => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = (): void => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
};

// One shared request: several places may ask for a token at the same time
// (the dashboard gate and the global OAuth watcher), and /api/token should
// only be called once for them.
let tokenRequest: Promise<boolean> | null = null;

// After a successful sign in, ask our Next.js token route for an API JWT
// and store it. The Express API and the navbar read it from localStorage.
export const storeApiToken = async (): Promise<boolean> => {
  if (!tokenRequest) {
    tokenRequest = (async () => {
      try {
        const response = await fetch("/api/token");
        if (!response.ok) return false;

        const data = (await response.json()) as { token?: string };
        if (!data.token) return false;

        setToken(data.token);
        return true;
      } catch {
        // Network failure: the caller shows a retry message.
        return false;
      } finally {
        tokenRequest = null;
      }
    })();
  }

  return tokenRequest;
};

// Return a usable API token, minting one from the BetterAuth session only
// when localStorage has none. OAuth sign-in is a full-page redirect, so no
// code after signIn.social() can store the JWT itself - this is the entry
// point for those flows (and for any page that needs a token on load).
export const ensureApiToken = async (): Promise<string | null> => {
  const existing = getToken();
  if (existing) return existing;

  return (await storeApiToken()) ? getToken() : null;
};

// The navbar and dashboard topbar read the session through useSession().
// That hook keeps its own store, so a plain getSession() does not update it;
// components listening for this event refetch after a profile save.
export const SESSION_UPDATED_EVENT = "krishihat:session-updated";

// Pull fresh session data, then tell the subscribed components to refetch.
export const refreshSession = async (): Promise<void> => {
  await authClient.getSession();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_UPDATED_EVENT));
  }
};
