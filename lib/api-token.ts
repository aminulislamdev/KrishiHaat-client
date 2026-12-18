import { createHmac } from "node:crypto";

// Minimal HS256 JWT signer.
// It produces the exact token format the Express API verifies
// with jsonwebtoken and JWT_SECRET. This file only ever runs on
// the server, so the secret never reaches the browser.

const base64url = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

export const signApiToken = (payload: { email: string }): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing in .env.local");

  const issuedAt = Math.floor(Date.now() / 1000);

  const header = base64url({ alg: "HS256", typ: "JWT" });
  const body = base64url({
    ...payload,
    iat: issuedAt,
    exp: issuedAt + 60 * 60 * 24 * 7, // 7 days, same as the API's own tokens
  });

  const signature = createHmac("sha256", secret).update(`${header}.${body}`).digest("base64url");

  return `${header}.${body}.${signature}`;
};
