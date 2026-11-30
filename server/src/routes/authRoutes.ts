/** Maps public account endpoints to validation, throttling, and auth handlers. */
import { Router } from "express";
import { authRateLimit } from "../middleware/rateLimit";
import { requireAuth } from "../middleware/authMiddleware";
import { validateBody } from "../middleware/validateBody";
import {
  login,
  currentUser,
  register,
  requestPasswordReset,
  resendVerification,
  resetPassword,
  verifyEmail,
  verifyEmailCode,
} from "../controllers/authController";
import {
  emailSchema,
  loginSchema,
  passwordResetSchema,
  registrationSchema,
  tokenSchema,
  verificationCodeSchema,
} from "../validation/schemas";

const router = Router();

router.get("/me", requireAuth, currentUser);

router.post(
  "/register",
  authRateLimit,
  validateBody(registrationSchema),
  register,
);
router.post("/login", authRateLimit, validateBody(loginSchema), login);
router.post("/verify-email", validateBody(tokenSchema), verifyEmail);
router.post(
  "/verify-email-code",
  authRateLimit,
  validateBody(verificationCodeSchema),
  verifyEmailCode,
);
router.post(
  "/resend-verification",
  authRateLimit,
  validateBody(emailSchema),
  resendVerification,
);
router.post(
  "/request-password-reset",
  authRateLimit,
  validateBody(emailSchema),
  requestPasswordReset,
);
router.post(
  "/reset-password",
  authRateLimit,
  validateBody(passwordResetSchema),
  resetPassword,
);

export default router;
