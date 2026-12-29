import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { signApiToken } from "@/lib/api-token";

// GET /api/token - exchanges the BetterAuth session for a JWT that
// the Express API understands. The browser gets the token, never the secret.
export async function GET() {
  // The session comes from the BetterAuth cookie the browser already has.
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const token = signApiToken({ email: session.user.email });

  return NextResponse.json({ token });
}
