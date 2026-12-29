import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { authConfig, DB_NAME } from "./auth-config";

// Reuse one Mongo client across Next.js dev reloads and serverless warm
// invocations instead of opening a new connection on every module evaluation.
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient };
const mongoClient = globalForMongo.mongoClient ?? new MongoClient(process.env.MONGODB_URI ?? "");
globalForMongo.mongoClient = mongoClient;

// BetterAuth stores users in the same MongoDB the Express API reads.
// It runs inside Next.js, and the Express API only verifies the JWT.
export const auth = betterAuth({
  ...authConfig,
  database: mongodbAdapter(mongoClient.db(DB_NAME)),
});
