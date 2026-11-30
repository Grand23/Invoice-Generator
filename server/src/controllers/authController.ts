/** Registers users and verifies credentials before issuing signed JWT sessions. */
import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Prisma } from "../generated/prisma";
import { env } from "../config/env";
import { prisma } from "../config/db";
import {
  AccountAction,
  consumeActionToken,
  consumeVerificationCode,
  createActionToken,
} from "../services/actionTokens";
import { sendAccountEmail } from "../services/emailService";

const signToken = (userId: string): string => {
  return jwt.sign({ userId }, env.jwtSecret, { expiresIn: "7d" });
};

const TOKEN_LIFETIMES = {
  EMAIL_VERIFICATION: 10 * 60 * 1000,
  PASSWORD_RESET: 60 * 60 * 1000,
} satisfies Record<AccountAction, number>;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

async function sendActionEmail(
  user: { id: string; name: string; email: string },
  type: AccountAction,
): Promise<string | undefined> {
  const { token, verificationCode } = await createActionToken(
    user.id,
    type,
    TOKEN_LIFETIMES[type],
  );
  const url = new URL("/", env.appUrl);
  url.searchParams.set(
    type === "EMAIL_VERIFICATION" ? "verifyToken" : "resetToken",
    token,
  );
  const firstName = escapeHtml(user.name);
  const isVerification = type === "EMAIL_VERIFICATION";
  const action = isVerification ? "verify your email" : "reset your password";
  await sendAccountEmail(
    user.email,
    isVerification ? "Verify your G-Invoicer email" : "Reset your G-Invoicer password",
    `<p>Hello ${firstName},</p><p>Use the link below to ${action}. This link expires in ${
      isVerification ? "10 minutes" : "1 hour"
    } and can only be used once.</p>${
      verificationCode
        ? `<p><strong>Your 6-digit verification code: ${verificationCode}</strong></p>`
        : ""
    }<p><a href="${url.toString()}">${isVerification ? "Verify email" : "Reset password"}</a></p>`,
  );
  return verificationCode;
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res
        .status(400)
        .json({ message: "Name, email, and password are required." });
      return;
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (existing) {
      res
        .status(409)
        .json({ message: "An account with this email already exists." });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        emailVerified: false,
      },
    });

    const verificationCode = await sendActionEmail(user, "EMAIL_VERIFICATION");
    res.status(202).json({
      message: env.isProduction
        ? "Account created. Check your email to verify your address."
        : "Account created. Email delivery is in preview mode; use the code below.",
      verificationCode: env.isProduction ? undefined : verificationCode,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required." });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    if (!user.emailVerified) {
      res.status(403).json({
        message: "Verify your email address before signing in.",
        code: "EMAIL_NOT_VERIFIED",
      });
      return;
    }

    res.json({
      token: signToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function currentUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authRequest = req as Request & { userId?: string };
    if (!authRequest.userId) {
      res.status(401).json({ message: "Session expired or token invalid." });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: authRequest.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
      },
    });
    if (!user) {
      res.status(401).json({ message: "Session expired or token invalid." });
      return;
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const consumed = await consumeActionToken(
      req.body.token,
      "EMAIL_VERIFICATION",
      async (transaction, userId) => {
        await transaction.user.update({
          where: { id: userId },
          data: { emailVerified: true },
        });
      },
    );

    if (!consumed) {
      res.status(400).json({ message: "Verification link is invalid or expired." });
      return;
    }
    res.json({ message: "Email verified. You can now sign in." });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmailCode(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const consumed = await consumeVerificationCode(
      req.body.email.toLowerCase(),
      req.body.code,
      async (transaction, userId) => {
        await transaction.user.update({
          where: { id: userId },
          data: { emailVerified: true },
        });
      },
    );

    if (!consumed) {
      res.status(400).json({ message: "Verification code is invalid or expired." });
      return;
    }
    res.json({ message: "Email verified. You can now sign in." });
  } catch (error) {
    next(error);
  }
}

export async function resendVerification(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { email: req.body.email.toLowerCase() },
      select: { id: true, name: true, email: true, emailVerified: true },
    });
    if (user && !user.emailVerified) {
      const verificationCode = await sendActionEmail(
        user,
        "EMAIL_VERIFICATION",
      );
      res.json({
        message: env.isProduction
          ? "If the account needs verification, a message has been sent."
          : "Verification email preview generated.",
        verificationCode: env.isProduction ? undefined : verificationCode,
      });
      return;
    }
    res.json({
      message: "If the account needs verification, a message has been sent.",
    });
  } catch (error) {
    next(error);
  }
}

export async function requestPasswordReset(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { email: req.body.email.toLowerCase() },
      select: { id: true, name: true, email: true },
    });
    if (user) await sendActionEmail(user, "PASSWORD_RESET");
    res.json({
      message: "If an account exists for that email, a reset link has been sent.",
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const consumed = await consumeActionToken(
      req.body.token,
      "PASSWORD_RESET",
      async (transaction: Prisma.TransactionClient, userId) => {
        await transaction.user.update({
          where: { id: userId },
          data: { password: hashedPassword },
        });
        await transaction.emailActionToken.updateMany({
          where: { userId, usedAt: null },
          data: { usedAt: new Date() },
        });
      },
    );

    if (!consumed) {
      res.status(400).json({ message: "Reset link is invalid or expired." });
      return;
    }
    res.json({ message: "Password reset. You can now sign in." });
  } catch (error) {
    next(error);
  }
}
