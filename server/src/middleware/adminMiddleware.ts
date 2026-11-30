import { NextFunction, Response } from "express";
import { prisma } from "../config/db";
import { AuthRequest } from "./authMiddleware";

export async function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ message: "Authentication required." });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { role: true },
    });

    if (!user || user.role !== "ADMIN") {
      res.status(403).json({ message: "Administrator access required." });
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
}
