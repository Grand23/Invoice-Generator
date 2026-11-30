import { NextFunction, Request, Response } from "express";
import { prisma } from "../config/db";

export async function listUsers(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: { select: { invoices: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(
      users.map(({ _count, ...user }) => ({
        ...user,
        invoiceCount: _count.invoices,
      })),
    );
  } catch (error) {
    next(error);
  }
}
