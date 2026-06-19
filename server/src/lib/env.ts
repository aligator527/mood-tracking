import dotenv from "dotenv";

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL", "postgresql://mood:mood@localhost:5432/mood?schema=public"),
  jwtSecret: required("JWT_SECRET", "dev-insecure-secret-change-me"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  cookieDomain: process.env.COOKIE_DOMAIN,
  isProd: (process.env.NODE_ENV ?? "development") === "production",
  // Secure cookies require HTTPS. Defaults to prod, but can be disabled for
  // same-origin HTTP setups (e.g. local Docker over http://localhost).
  cookieSecure:
    process.env.COOKIE_SECURE != null
      ? process.env.COOKIE_SECURE === "true"
      : (process.env.NODE_ENV ?? "development") === "production",
};
