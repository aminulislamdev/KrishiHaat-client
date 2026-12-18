import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

// BetterAuth client for the Next.js app.
// The additionalFields tell TypeScript about our extra user fields
// (the same ones the server stores in MongoDB).
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:3000",
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string" },
        phone: { type: "string" },
        district: { type: "string" },
        address: { type: "string" },
        farmName: { type: "string" },
        isVerified: { type: "boolean" },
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
