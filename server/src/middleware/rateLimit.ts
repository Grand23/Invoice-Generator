/** Caps general API traffic and applies a stricter limit to login and registration. */
import rateLimit, { ipKeyGenerator } from "express-rate-limit";

export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
});

export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    return email
      ? `email:${email}`
      : `ip:${ipKeyGenerator(req.ip || "unknown")}`;
  },
  message: { message: "Too many authentication attempts. Try again after 15 minutes." },
  skip: () => process.env.NODE_ENV === "test",
});
