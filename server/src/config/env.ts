import "dotenv/config";

const isProduction = process.env.NODE_ENV === "production";

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function requireHttpsOrigin(name: string, value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid HTTPS origin.`);
  }
  if (url.protocol !== "https:" || url.origin !== value) {
    throw new Error(`${name} must be an HTTPS origin without a path.`);
  }
  return url.origin;
}

const jwtSecret = requiredEnv("JWT_SECRET");
if (isProduction && jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production.");
}

const databaseUrl = requiredEnv("DATABASE_URL");
const clientUrl = isProduction
  ? requireHttpsOrigin("CLIENT_URL", requiredEnv("CLIENT_URL"))
  : process.env.CLIENT_URL || "http://localhost:5173";
const appUrl = isProduction
  ? requireHttpsOrigin("APP_URL", requiredEnv("APP_URL"))
  : process.env.APP_URL || clientUrl;
const resendApiKey = isProduction
  ? requiredEnv("RESEND_API_KEY")
  : process.env.RESEND_API_KEY;
const emailFrom = isProduction
  ? requiredEnv("EMAIL_FROM")
  : process.env.EMAIL_FROM;
const sentryDsn = isProduction
  ? requiredEnv("SENTRY_DSN")
  : process.env.SENTRY_DSN;

export const env = {
  isProduction,
  port: Number(process.env.PORT) || 5000,
  jwtSecret,
  databaseUrl,
  clientUrl,
  appUrl,
  resendApiKey,
  emailFrom,
  sentryDsn,
  trustProxyHops: Number(process.env.TRUST_PROXY_HOPS) || 0,
};
