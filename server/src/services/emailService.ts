import { env } from "../config/env";

export async function sendAccountEmail(
  to: string,
  subject: string,
  html: string,
): Promise<void> {
  if (!env.resendApiKey || !env.emailFrom) {
    if (!env.isProduction) {
      console.info(`[Development email preview] ${to} - ${subject}\n${html}`);
      return;
    }
    throw new Error("Email delivery is not configured.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: env.emailFrom, to, subject, html }),
  });

  if (!response.ok) {
    throw new Error(`Email delivery failed with status ${response.status}.`);
  }
}
