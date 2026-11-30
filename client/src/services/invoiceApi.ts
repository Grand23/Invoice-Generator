import { AdminUser, AuthResponse, InvoiceData } from "../types/invoice";

/** Browser API client adds the saved JWT and provides typed account/invoice calls. */
const TOKEN_KEY = "invoice_sampler_token";
const USER_KEY = "invoice_sampler_user";

export function getStoredAuth(): AuthResponse | null {
  const token = localStorage.getItem(TOKEN_KEY);
  const rawUser = localStorage.getItem(USER_KEY);
  if (!token || !rawUser) return null;
  try {
    return { token, user: JSON.parse(rawUser) };
  } catch {
    return null;
  }
}

export function saveStoredAuth(auth: AuthResponse): void {
  localStorage.setItem(TOKEN_KEY, auth.token);
  localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
}

export function clearStoredAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const auth = getStoredAuth();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (auth?.token) {
    headers.Authorization = `Bearer ${auth.token}`;
  }

  const res = await fetch(url, { ...options, headers });
  if (res.status === 204) return undefined as T;

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "API request failed");
  }
  return data as T;
}

export const invoiceApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<{ message: string; verificationCode?: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  currentUser: () =>
    request<{ user: AuthResponse["user"] }>("/api/auth/me"),

  verifyEmail: (token: string) =>
    request<{ message: string }>("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    }),

  verifyEmailCode: (email: string, code: string) =>
    request<{ message: string }>("/api/auth/verify-email-code", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    }),

  resendVerification: (email: string) =>
    request<{ message: string; verificationCode?: string }>("/api/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  requestPasswordReset: (email: string) =>
    request<{ message: string }>("/api/auth/request-password-reset", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, password: string) =>
    request<{ message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),

  adminUsers: () => request<AdminUser[]>("/api/admin/users"),

  list: () => request<InvoiceData[]>("/api/invoices"),

  create: (invoice: InvoiceData) =>
    request<InvoiceData>("/api/invoices", {
      method: "POST",
      body: JSON.stringify(invoice),
    }),

  update: (id: string, invoice: InvoiceData) =>
    request<InvoiceData>(`/api/invoices/${id}`, {
      method: "PUT",
      body: JSON.stringify(invoice),
    }),

  remove: (id: string) =>
    request<void>(`/api/invoices/${id}`, {
      method: "DELETE",
    }),
};
