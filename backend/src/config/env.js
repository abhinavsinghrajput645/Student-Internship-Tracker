import dotenv from "dotenv";

dotenv.config();

const parseOrigins = (value) => {
  if (!value) return ["http://localhost:5173"];
  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  port: Number(process.env.PORT) || 5001,
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "dev-fallback-secret-change-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrls: parseOrigins(process.env.CLIENT_URL),
  coordinatorAccessCode: process.env.COORDINATOR_ACCESS_CODE || "",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === "true",
};
