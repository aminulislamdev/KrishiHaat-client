// One place for every request to the Express API.
// Components never call fetch directly: components -> src/api/*.ts -> apiFetch.

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://krishi-s.vercel.app/api";

// A small error class so pages can react to the HTTP status
// (for example: 401 means "log in again").
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

type QueryValue = string | number | boolean | undefined;

type ApiFetchOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
  params?: Record<string, QueryValue>;
};

export const apiFetch = async <T>(path: string, options: ApiFetchOptions = {}): Promise<T> => {
  const { method = "GET", body, token, params } = options;

  // Build "?search=mango&page=2" and skip empty values so the URL stays clean.
  const query = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
  }
  const queryString = query.toString();
  const url = `${API_URL}${path}${queryString ? `?${queryString}` : ""}`;

  // One function so the request can be replayed with a refreshed token.
  const send = (requestToken?: string): Promise<Response> => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    // Protected routes expect: Authorization: Bearer <token>
    if (requestToken) headers.Authorization = `Bearer ${requestToken}`;

    return fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      // Profile and auth data change on the server (e.g. operator verification),
      // so a GET must never be answered from the browser cache.
      cache: method === "GET" ? "no-store" : undefined,
    });
  };

  let response = await send(token);

  // A 401 on an authenticated call usually means the 7-day JWT expired while
  // the BetterAuth session is still valid: refresh it and retry ONCE.
  // Public calls (no token) never take this path.
  if (response.status === 401 && token) {
    // Loaded lazily so public/server fetches never pull in the auth client.
    const { clearToken, getToken, storeApiToken } = await import("@/lib/auth-client");

    // Another request may have refreshed the token while this one was in
    // flight - then just retry with it instead of minting a second one.
    let nextToken = getToken();
    if (!nextToken || nextToken === token) {
      nextToken = (await storeApiToken()) ? getToken() : null;
    }

    if (nextToken) {
      response = await send(nextToken);
    }

    // No refresh possible, or the fresh token is rejected too: drop the
    // unusable JWT so the existing sign-in / session-expiry prompts take over.
    if (!nextToken || response.status === 401) clearToken();
  }

  // Our API always answers with JSON - even errors - so we read it once.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message ?? `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return data as T;
};
