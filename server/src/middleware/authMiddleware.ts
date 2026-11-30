/** Verifies bearer JWTs and attaches the authenticated user ID to each request. */
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AuthRequest extends Request {
  userId?: string;
}

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res
      .status(401)
      .json({ message: "Missing or invalid authorization token." });
    return;
  }

  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (typeof payload === "string" || typeof payload.userId !== "string") {
      res.status(401).json({ message: "Session expired or token invalid." });
      return;
    }
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ message: "Session expired or token invalid." });
  }
}
