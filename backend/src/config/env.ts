import dotenv from "dotenv";

dotenv.config();

/**
 * Returns the value of a required environment variable,
 * or throws immediately at startup if it's missing.
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`❌ Missing required environment variable: ${name}`);
  }
  return value;
}

/**
 * Centralized environment configuration.
 * All env vars are validated at startup — fail fast if anything is missing.
 */
export const env = {
  PORT: parseInt(process.env.PORT || "5000", 10),
  MONGODB_URI: required("MONGODB_URI"),
  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",
} as const;
