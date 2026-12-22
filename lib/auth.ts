import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

// Next.js reloads modules in development, so we reuse one Mongo client
// instead of opening a new connection on every reload.
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient };
const mongoClient = globalForMongo.mongoClient ?? new MongoClient(process.env.MONGODB_URI ?? "");

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = mongoClient;
}

// Must match DB_NAME in the Express API (API/src/config/db.ts),
// so both apps read and write the same database.
const DB_NAME = "krishihat";

// The deployed web app. Always trusted, whatever BETTER_AUTH_URL says.
const PRODUCTION_WEB_URL = "https://krishihaat-c.vercel.app";

// Origins BetterAuth accepts for auth requests (login, signup, reset...).
// localhost is only trusted outside production, so a deployed build
// never accepts requests from a developer machine.
const trustedOrigins = Array.from(
  new Set(
    [
      process.env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
      PRODUCTION_WEB_URL,
      process.env.NODE_ENV !== "production" ? "http://localhost:3000" : undefined,
    ].filter((origin): origin is string => Boolean(origin))
  )
);

// The public URL of this app. A trailing slash would end up inside the
// Google redirect URI (//api/auth/callback), so it is stripped.
const baseURL = (process.env.BETTER_AUTH_URL ?? PRODUCTION_WEB_URL).replace(/\/$/, "");

// BetterAuth stores users in the same MongoDB the Express API reads.
// It runs inside Next.js, and the Express API only verifies the JWT.
export const auth = betterAuth({
  database: mongodbAdapter(mongoClient.db(DB_NAME)),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL,
  trustedOrigins,
  advanced: {
    // The OAuth callback is a top-level GET from Google. SameSite=Lax sends
    // the state cookie on that navigation; Strict would hide it and break
    // the flow. This keeps CSRF protection, it does not weaken it.
    // Secure cookies are required on the https deployment.
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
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
      // .env currently stores these as Google_Cloud_ID / Google_Cloud_SECRET,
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
});
