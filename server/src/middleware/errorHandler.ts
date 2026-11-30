/** Logs unhandled API errors and returns a JSON error response to the client. */
import { Request, Response, NextFunction } from "express";
import * as Sentry from "@sentry/node";
import { env } from "../config/env";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  Sentry.captureException(err);
  console.error(
    "[Server Error]:",
    env.isProduction ? err.name : err,
  );
  res.status(500).json({ message: "Internal server error." });
}
