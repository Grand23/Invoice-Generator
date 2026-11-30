import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Server } from "node:http";
import type { Express } from "express";
import type { PrismaClient } from "../src/generated/prisma";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "integration-test-secret-not-for-production";
process.env.DATABASE_URL ??=
  "postgresql://postgres:postgres@127.0.0.1:5432/g_invoicer_test";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.APP_URL = "http://localhost:5173";
process.env.RESEND_API_KEY = "re_test";
process.env.EMAIL_FROM = "G-Invoicer <test@example.test>";

const emailMessages: Array<{ to: string; html: string }> = [];
const savedFetch = globalThis.fetch;
let app: Express;
let prisma: PrismaClient;
let server: Server;
let baseUrl: string;

globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  if (url === "https://api.resend.com/emails") {
    const body = JSON.parse(String(init?.body)) as {
      to: string;
      html: string;
    };
    emailMessages.push(body);
    return new Response(JSON.stringify({ id: "email_test" }), { status: 200 });
  }
  return savedFetch(input, init);
};

before(async () => {
  ({ app } = await import("../src/app"));
  ({ prisma } = await import("../src/config/db"));
  await prisma.$connect();
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (prisma) {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            "integration-user@example.test",
            "integration-other@example.test",
            "integration-admin@example.test",
          ],
        },
      },
    });
    await prisma.$disconnect();
  }
  if (server) await new Promise<void>((resolve) => server.close(() => resolve()));
  globalThis.fetch = savedFetch;
});

async function postJson(
  path: string,
  body: unknown,
  token?: string,
): Promise<Response> {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
}

async function verifyLatestEmail(): Promise<string> {
  const message = emailMessages.at(-1);
  assert(message, "expected an email to be sent");
  const href = message.html.match(/href="([^"]+)"/)?.[1];
  assert(href, "expected the email to include a link");
  const token = new URL(href).searchParams.get("verifyToken");
  assert(token, "expected an email verification token");
  const response = await postJson("/api/auth/verify-email", { token });
  assert.equal(response.status, 200);
  return token;
}

async function verifyLatestEmailWithCode(email: string): Promise<void> {
  const message = emailMessages.at(-1);
  assert(message, "expected an email to be sent");
  const code = message.html.match(/6-digit verification code: (\d{6})/)?.[1];
  assert(code, "expected an email verification code");

  const response = await postJson("/api/auth/verify-email-code", { email, code });
  assert.equal(response.status, 200);

  const replay = await postJson("/api/auth/verify-email-code", { email, code });
  assert.equal(replay.status, 400);
}

test("signup, verification, login, reset, owner-scoped invoices, and admin fields", async () => {
  const health = await fetch(`${baseUrl}/health`);
  assert.equal(health.status, 200);
  const healthBody = (await health.json()) as { status: string };
  assert.equal(healthBody.status, "ok");
  const disallowedOrigin = await fetch(`${baseUrl}/health`, {
    headers: { Origin: "https://attacker.example" },
  });
  assert.equal(disallowedOrigin.headers.get("access-control-allow-origin"), null);

  const registerUser = async (email: string) => {
    const response = await postJson("/api/auth/register", {
      name: "Integration User",
      email,
      password: "A-strong-test-password",
    });
    assert.equal(response.status, 202);
    return response.json();
  };

  await registerUser("integration-user@example.test");
  const unverifiedLogin = await postJson("/api/auth/login", {
    email: "integration-user@example.test",
    password: "A-strong-test-password",
  });
  assert.equal(unverifiedLogin.status, 403);
  await verifyLatestEmailWithCode("integration-user@example.test");


  const firstLogin = await postJson("/api/auth/login", {
    email: "integration-user@example.test",
    password: "A-strong-test-password",
  });
  assert.equal(firstLogin.status, 200);
  const firstAuth = (await firstLogin.json()) as {
    token: string;
    user: { role: string; emailVerified: boolean };
  };
  assert.equal(firstAuth.user.role, "USER");
  assert.equal(firstAuth.user.emailVerified, true);

  await registerUser("integration-other@example.test");
  await verifyLatestEmail();
  const secondLogin = await postJson("/api/auth/login", {
    email: "integration-other@example.test",
    password: "A-strong-test-password",
  });
  const secondAuth = (await secondLogin.json()) as { token: string };
  assert.equal(secondLogin.status, 200);

  const invoicePayload = {
    invoiceNumber: "TEST-001",
    issueDate: "2026-11-27",
    dueDate: "2026-12-27",
    paymentTerms: "30 days",
    currency: "ZAR",
    business: {
      name: "Seller",
      email: "seller@example.test",
      phone: "",
      address: "",
      vatNumber: "",
      logoUrl: null,
    },
    client: {
      name: "Client",
      company: "",
      email: "client@example.test",
      address: "",
      vatNumber: "",
    },
    items: [{ id: "line-1", description: "Service", quantity: 1, unitPrice: 100 }],
    taxRate: 15,
    discountAmount: 0,
    notes: "",
    bankingDetails: "",
  };

  const unauthenticatedExport = await postJson(
    "/api/invoices/export-html",
    invoicePayload,
  );
  assert.equal(unauthenticatedExport.status, 401);

  const createdResponse = await postJson(
    "/api/invoices",
    invoicePayload,
    firstAuth.token,
  );
  assert.equal(createdResponse.status, 201);
  const createdInvoice = (await createdResponse.json()) as { id: string };

  const ownerRead = await fetch(
    `${baseUrl}/api/invoices/${createdInvoice.id}`,
    { headers: { Authorization: `Bearer ${firstAuth.token}` } },
  );
  assert.equal(ownerRead.status, 200);

  const otherList = await fetch(`${baseUrl}/api/invoices`, {
    headers: { Authorization: `Bearer ${secondAuth.token}` },
  });
  assert.deepEqual(await otherList.json(), []);

  for (const [method, body] of [
    ["GET", undefined],
    ["PUT", invoicePayload],
    ["DELETE", undefined],
  ] as const) {
    const response = await fetch(
      `${baseUrl}/api/invoices/${createdInvoice.id}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${secondAuth.token}`,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      },
    );
    assert.equal(response.status, 404);
  }

  const updatedResponse = await fetch(
    `${baseUrl}/api/invoices/${createdInvoice.id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${firstAuth.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...invoicePayload, invoiceNumber: "TEST-002" }),
    },
  );
  assert.equal(updatedResponse.status, 200);
  const deletedResponse = await fetch(
    `${baseUrl}/api/invoices/${createdInvoice.id}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${firstAuth.token}` },
    },
  );
  assert.equal(deletedResponse.status, 204);

  const regularAdminList = await fetch(`${baseUrl}/api/admin/users`, {
    headers: { Authorization: `Bearer ${firstAuth.token}` },
  });
  assert.equal(regularAdminList.status, 403);

  await registerUser("integration-admin@example.test");
  await verifyLatestEmail();
  await prisma.user.update({
    where: { email: "integration-admin@example.test" },
    data: { role: "ADMIN" },
  });
  const adminLogin = await postJson("/api/auth/login", {
    email: "integration-admin@example.test",
    password: "A-strong-test-password",
  });
  const adminAuth = (await adminLogin.json()) as { token: string };
  const adminList = await fetch(`${baseUrl}/api/admin/users`, {
    headers: { Authorization: `Bearer ${adminAuth.token}` },
  });
  assert.equal(adminList.status, 200);
  const users = (await adminList.json()) as Array<Record<string, unknown>>;
  const listedUser = users.find(
    (user) => user.email === "integration-user@example.test",
  );
  assert(listedUser);
  assert.equal(typeof listedUser.invoiceCount, "number");
  assert.equal("password" in listedUser, false);
  assert.equal("role" in listedUser, false);

  const resetRequest = await postJson("/api/auth/request-password-reset", {
    email: "integration-user@example.test",
  });
  assert.equal(resetRequest.status, 200);
  const resetHref = emailMessages.at(-1)!.html.match(/href="([^"]+)"/)![1];
  const resetToken = new URL(resetHref).searchParams.get("resetToken");
  assert(resetToken);

  const passwordReset = await postJson("/api/auth/reset-password", {
    token: resetToken,
    password: "Another-strong-test-password",
  });
  assert.equal(passwordReset.status, 200);
  const resetReplay = await postJson("/api/auth/reset-password", {
    token: resetToken,
    password: "Third-strong-test-password",
  });
  assert.equal(resetReplay.status, 400);

  const resetLogin = await postJson("/api/auth/login", {
    email: "integration-user@example.test",
    password: "Another-strong-test-password",
  });
  assert.equal(resetLogin.status, 200);
});
