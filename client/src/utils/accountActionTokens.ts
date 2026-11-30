const url = new URL(window.location.href);

let verificationToken = url.searchParams.get("verifyToken");
let passwordResetToken = url.searchParams.get("resetToken");

if (verificationToken || passwordResetToken) {
  url.searchParams.delete("verifyToken");
  url.searchParams.delete("resetToken");
  window.history.replaceState(null, "", url.toString());
}

export function consumeAccountActionTokens(): {
  verificationToken: string | null;
  passwordResetToken: string | null;
} {
  const tokens = { verificationToken, passwordResetToken };
  verificationToken = null;
  passwordResetToken = null;
  return tokens;
}
