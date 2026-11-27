import dotenv from "dotenv";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";

// In production, refuse to start with missing secrets instead of falling back to insecure defaults
const requireInProduction = (name: string, devDefault: string): string => {
  const value = process.env[name];
  if (value) return value;
  if (isProduction) {
    throw new Error(`CRITICAL: ${name} environment variable is not set in production`);
  }
  console.warn(`[env] ${name} not set, using development default`);
  return devDefault;
};

export const env = {
  // Server
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || "development",
  // Database
  MONGODB_URI: requireInProduction("MONGODB_URI", "mongodb://localhost:27017/pms_local"),

  // JWT
  JWT_SECRET: requireInProduction("JWT_SECRET", "dev-only-secret-change-me"),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "24h",
};
