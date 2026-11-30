import { createHash, randomBytes, randomInt } from "node:crypto";
import { Prisma } from "../generated/prisma";
import { prisma } from "../config/db";

export type AccountAction = "EMAIL_VERIFICATION" | "PASSWORD_RESET";

export function hashActionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createActionToken(
  userId: string,
  type: AccountAction,
  expiresInMs: number,
): Promise<{ token: string; verificationCode?: string }> {
  const token = randomBytes(32).toString("hex");
  const verificationCode =
    type === "EMAIL_VERIFICATION"
      ? String(randomInt(100000, 1000000))
      : undefined;
  const now = new Date();

  await prisma.$transaction([
    prisma.emailActionToken.updateMany({
      where: { userId, type, usedAt: null },
      data: { usedAt: now },
    }),
    prisma.emailActionToken.create({
      data: {
        userId,
        type,
        tokenHash: hashActionToken(token),
        verificationCodeHash: verificationCode
          ? hashActionToken(verificationCode)
          : null,
        expiresAt: new Date(now.getTime() + expiresInMs),
      },
    }),
  ]);

  return { token, verificationCode };
}

export async function consumeVerificationCode(
  email: string,
  code: string,
  updateAccount: (
    transaction: Prisma.TransactionClient,
    userId: string,
  ) => Promise<void>,
): Promise<boolean> {
  const codeHash = hashActionToken(code);
  const now = new Date();

  return prisma.$transaction(async (transaction) => {
    const storedToken = await transaction.emailActionToken.findFirst({
      where: {
        type: "EMAIL_VERIFICATION",
        verificationCodeHash: codeHash,
        usedAt: null,
        expiresAt: { gt: now },
        user: { email },
      },
      select: { id: true, userId: true },
    });

    if (!storedToken) return false;

    const result = await transaction.emailActionToken.updateMany({
      where: {
        id: storedToken.id,
        usedAt: null,
        expiresAt: { gt: now },
      },
      data: { usedAt: now },
    });
    if (result.count !== 1) return false;

    await updateAccount(transaction, storedToken.userId);
    return true;
  });
}

export async function consumeActionToken(
  token: string,
  type: AccountAction,
  updateAccount: (
    transaction: Prisma.TransactionClient,
    userId: string,
  ) => Promise<void>,
): Promise<boolean> {
  const tokenHash = hashActionToken(token);
  const now = new Date();

  return prisma.$transaction(async (transaction) => {
    const storedToken = await transaction.emailActionToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, type: true, expiresAt: true, usedAt: true },
    });

    if (
      !storedToken ||
      storedToken.type !== type ||
      storedToken.usedAt ||
      storedToken.expiresAt <= now
    ) {
      return false;
    }

    const result = await transaction.emailActionToken.updateMany({
      where: {
        id: storedToken.id,
        usedAt: null,
        expiresAt: { gt: now },
      },
      data: { usedAt: now },
    });
    if (result.count !== 1) return false;

    await updateAccount(transaction, storedToken.userId);
    return true;
  });
}
