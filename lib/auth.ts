import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { authConfig, DB_NAME } from "./auth-config";

const MONGO_CLIENT_OPTIONS = {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 10000,
  maxPoolSize: 10,
} as const;

const createAuth = (client: MongoClient) =>
  // BetterAuth stores users in the same MongoDB the Express API reads.
  // It runs inside Next.js, and the Express API only verifies the JWT.
  betterAuth({
    ...authConfig,
    database: mongodbAdapter(client.db(DB_NAME)),
  });

type AuthInstance = ReturnType<typeof createAuth>;

type MongoClientInternal = {
  topology?: { s?: { state?: string } };
  s?: { hasBeenClosed?: boolean };
};

export const isClientTopologyClosed = (client: MongoClient): boolean => {
  const internal = client as unknown as MongoClientInternal;
  const state = internal.topology?.s?.state;
  return Boolean(internal.s?.hasBeenClosed) || state === "closed" || state === "closing";
};

// Reuse one connected Mongo client + BetterAuth instance across Next.js dev
// reloads and warm Vercel invocations, while resetting immediately if a
// connection fails or its topology closes across serverless freeze/thaw cycles.
const globalForAuth = globalThis as unknown as {
  mongoClient?: MongoClient;
  mongoConnectPromise?: Promise<MongoClient>;
  betterAuthInstance?: AuthInstance;
};

const resetAuthState = (clientToReset?: MongoClient): void => {
  if (clientToReset && globalForAuth.mongoClient !== clientToReset) return;

  const client = clientToReset ?? globalForAuth.mongoClient;
  globalForAuth.mongoClient = undefined;
  globalForAuth.mongoConnectPromise = undefined;
  globalForAuth.betterAuthInstance = undefined;

  if (client) {
    void client.close().catch(() => undefined);
  }
};

const ensureMongoConnected = async (): Promise<MongoClient> => {
  const existing = globalForAuth.mongoClient;
  if (existing && isClientTopologyClosed(existing)) {
    resetAuthState(existing);
  }

  if (!globalForAuth.mongoClient) {
    const client = new MongoClient(process.env.MONGODB_URI ?? "", MONGO_CLIENT_OPTIONS);
    client.on("topologyClosed", () => resetAuthState(client));
    globalForAuth.mongoClient = client;
    globalForAuth.mongoConnectPromise = client.connect().catch((error) => {
      resetAuthState(client);
      throw error;
    });
  }

  if (!globalForAuth.mongoConnectPromise) {
    const client = globalForAuth.mongoClient;
    globalForAuth.mongoConnectPromise = client.connect().catch((error) => {
      resetAuthState(client);
      throw error;
    });
  }

  return globalForAuth.mongoConnectPromise;
};

// Connect MongoClient BEFORE instantiating BetterAuth so background index setup
// never initiates an un-awaited autoConnect() that freezes mid-handshake on
// Vercel and leaves a permanently closed topology on the cached client.
export const getAuth = async (): Promise<AuthInstance> => {
  let client = await ensureMongoConnected();

  if (isClientTopologyClosed(client)) {
    resetAuthState(client);
    client = await ensureMongoConnected();
  }

  if (!globalForAuth.betterAuthInstance) {
    globalForAuth.betterAuthInstance = createAuth(client);
  }

  return globalForAuth.betterAuthInstance;
};
