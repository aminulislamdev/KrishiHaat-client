import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

// BetterAuth handles every /api/auth/* request here:
// sign in, sign up, Google sign in, session, sign out.
export const { GET, POST } = toNextJsHandler(async (request) => {
  const auth = await getAuth();
  return auth.handler(request);
});
