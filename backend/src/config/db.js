import mongoose from "mongoose";
import { env } from "./env.js";

let memoryServerInstance = null;

export const connectDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let uri = env.mongodbUri;

  if (env.useInMemoryDb) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServerInstance = await MongoMemoryServer.create();
    uri = memoryServerInstance.getUri();
    console.log("Connected using in-memory MongoDB instance for local testing.");
  }

  if (!uri || uri.includes("<username>") || uri.includes("<cluster>")) {
    throw new Error(
      "MONGODB_URI is not configured. Set a valid MONGODB_URI in backend/.env (or set USE_IN_MEMORY_DB=true for local offline testing)."
    );
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
};

export const disconnectDatabase = async () => {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
};
