import * as Sentry from "@sentry/node";
import cors from "cors";
import express from "express";
import { prisma } from "./config/db";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { apiRateLimit } from "./middleware/rateLimit";
import adminRoutes from "./routes/adminRoutes";
import authRoutes from "./routes/authRoutes";
import invoiceRoutes from "./routes/invoiceRoutes";

Sentry.init({
  dsn: env.sentryDsn,
  environment: process.env.NODE_ENV || "development",
});

export const app = express();

if (env.trustProxyHops > 0) {
  app.set("trust proxy", env.trustProxyHops);
}

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, Boolean(origin) && origin === env.clientUrl);
    },
    credentials: true,
  }),
);
app.use("/api", apiRateLimit);
app.use(express.json({ limit: "5mb" }));

const healthCheck: express.RequestHandler = async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  } catch (error) {
    console.error(
      "[Health Check] PostgreSQL is unreachable:",
      env.isProduction ? "database query failed" : error,
    );
    res.status(503).json({ status: "unavailable" });
  }
};

app.get("/health", healthCheck);
app.get("/api/health", healthCheck);

app.use("/api/auth", authRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);
