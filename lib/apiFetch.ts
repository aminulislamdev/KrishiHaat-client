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

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  // Protected routes expect: Authorization: Bearer <token>
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    // Profile and auth data change on the server (e.g. operator verification),
    // so a GET must never be answered from the browser cache.
    cache: method === "GET" ? "no-store" : undefined,
  });

  // Our API always answers with JSON - even errors - so we read it once.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message ?? `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return data as T;
};
