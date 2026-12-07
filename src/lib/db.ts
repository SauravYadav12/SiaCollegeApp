import mongoose from "mongoose";

const cache = globalThis as unknown as { mongoose?: Promise<typeof mongoose> };
const production = process.env.NODE_ENV === "production";

export function connectDb() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  cache.mongoose ??= mongoose
    .connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB,
      bufferCommands: false,
      autoIndex: !production,
      autoCreate: !production,
      serverSelectionTimeoutMS: 10000,
    })
    .catch((error) => {
      cache.mongoose = undefined;
      throw error;
    });
  return cache.mongoose;
}
