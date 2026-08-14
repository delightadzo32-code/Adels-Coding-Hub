import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not configured");
const mongoUri: string = uri;

const globalCache = global as typeof globalThis & {
  mongooseCache?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
};

const cache = globalCache.mongooseCache ?? { conn: null, promise: null };
globalCache.mongooseCache = cache;

export async function connectDB() {
  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(mongoUri, { dbName: "adelscodinghub", bufferCommands: false });
  cache.conn = await cache.promise;
  return cache.conn;
}
