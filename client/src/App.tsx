import React, { useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";
import { AuthResponse, InvoiceData } from "./types/invoice";
import { DEFAULT_INVOICE_DATA } from "./utils/defaultInvoiceData";
import { useInvoiceCalculations } from "./hooks/useInvoiceCalculations";
import {
  clearStoredAuth,
  getStoredAuth,
  invoiceApi,
  saveStoredAuth,
} from "./services/invoiceApi";
import { Navbar } from "./components/layout/Navbar";
import { SplitWorkspace } from "./components/layout/SplitWorkspace";
import { BusinessDetailsForm } from "./components/editor/BusinessDetailsForm";
import { ClientDetailsForm } from "./components/editor/ClientDetailsForm";
import { InvoiceMetaForm } from "./components/editor/InvoiceMetaForm";
import { LineItemsTable } from "./components/editor/LineItemsTable";
import { TotalsAndNotesForm } from "./components/editor/TotalsAndNotesForm";
import { InvoicePreview } from "./components/preview/InvoicePreview";
import { Button } from "./components/common/Button";
import { InputField } from "./components/common/InputField";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { consumeAccountActionTokens } from "./utils/accountActionTokens";

/** Initial empty invoice used by the Blank action. */
const BLANK_INVOICE: InvoiceData = {
  ...DEFAULT_INVOICE_DATA,
  id: undefined,
  invoiceNumber: "INV-001",
  business: {
    name: "",
    email: "",
    phone: "",
    address: "",
    vatNumber: "",
    logoUrl: null,
  },
  client: { name: "", company: "", email: "", address: "", vatNumber: "" },
  items: [{ id: "item-1", description: "", quantity: 1, unitPrice: 0 }],
  discountAmount: 0,
  notes: "",
  bankingDetails: "",
};

/** Coordinates invoice editing, live totals, account actions, theme, and help UI. */
export function App() {
  const [invoice, setInvoice] = useState<InvoiceData>(DEFAULT_INVOICE_DATA);
  const [isDarkTheme, setIsDarkTheme] = useState(
    () => localStorage.getItem("g-invoicer-theme") === "dark",
  );
  const [auth, setAuth] = useState<AuthResponse | null>(() => getStoredAuth());
  const [savedList, setSavedList] = useState<InvoiceData[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [showResetRequest, setShowResetRequest] = useState(false);
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const totals = useInvoiceCalculations(invoice);

  useEffect(() => {
    localStorage.setItem("g-invoicer-theme", isDarkTheme ? "dark" : "light");
  }, [isDarkTheme]);

  useEffect(() => {
    if (!auth) return;
    invoiceApi
      .currentUser()
      .then((response) => {
        if (response.user.id !== auth.user.id) return;
        setAuth({
          token: auth.token,
          user: response.user,
        });
      })
      .catch(() => {
        clearStoredAuth();
        setAuth(null);
        notify("Your sign-in session has expired.");
      });
  }, []);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  useEffect(() => {
    const { verificationToken, passwordResetToken } =
      consumeAccountActionTokens();

    if (passwordResetToken) {
      setResetToken(passwordResetToken);
      setShowAuthModal(true);
    }

    if (verificationToken) {
      invoiceApi
        .verifyEmail(verificationToken)
        .then((result) => notify(result.message))
        .catch((error: Error) => notify(error.message));
    }

  }, []);

  const fetchSavedInvoices = async () => {
    if (!auth) return;
    try {
      const list = await invoiceApi.list();
      setSavedList(list);
    } catch (err) {
      notify((err as Error).message);
    }
  };

  useEffect(() => {
    if (auth) fetchSavedInvoices();
  }, [auth]);

  useEffect(() => {
    if (!auth) return;
    const draftKey = `g-invoicer-draft-${auth.user.id}`;
    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft) {
      try {
        setInvoice(JSON.parse(savedDraft));
      } catch {
        localStorage.removeItem(draftKey);
      }
    }
  }, [auth?.user.id]);

  useEffect(() => {
    if (!auth) return;
    localStorage.setItem(
      `g-invoicer-draft-${auth.user.id}`,
      JSON.stringify(invoice),
    );
  }, [auth?.user.id, invoice]);

  const updateInvoice = (fields: Partial<InvoiceData>) => {
    setInvoice((prev) => ({ ...prev, ...fields }));
  };

  const handleSaveCloud = async () => {
    if (!auth) {
      setShowAuthModal(true);
      return;
    }
    setIsSaving(true);
    try {
      const saved = invoice.id
        ? await invoiceApi.update(invoice.id, invoice)
        : await invoiceApi.create(invoice);
      setInvoice(saved);
      await fetchSavedInvoices();
      notify(`Saved ${saved.invoiceNumber} to PostgreSQL.`);
    } catch (err) {
      notify((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isRegister) {
        const response = await invoiceApi.register(authForm);
        notify(response.message);
        setAuthForm({ ...authForm, password: "" });
        setIsRegister(false);
        if (response.verificationCode) {
          setVerificationCode(response.verificationCode);
        }
        setShowEmailVerification(true);
        return;
      }

      const response = await invoiceApi.login({
            email: authForm.email,
            password: authForm.password,
          });
      saveStoredAuth(response);
      setAuth(response);
      setShowAuthModal(false);
      notify(`Welcome, ${response.user.name}!`);
    } catch (err) {
      const error = err as Error;
      if (error.message === "Verify your email address before signing in.") {
        setShowEmailVerification(true);
      }
      notify(error.message);
    }
  };

  const handleVerifyEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await invoiceApi.verifyEmailCode(
        authForm.email,
        verificationCode,
      );
      setShowEmailVerification(false);
      setVerificationCode("");
      notify(response.message);
    } catch (error) {
      notify((error as Error).message);
    }
  };

  const handlePasswordResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await invoiceApi.requestPasswordReset(authForm.email);
      notify(response.message);
      setShowResetRequest(false);
    } catch (error) {
      notify((error as Error).message);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken) return;
    try {
      const response = await invoiceApi.resetPassword(
        resetToken,
        resetPassword,
      );
      setResetToken(null);
      setResetPassword("");
      notify(response.message);
    } catch (error) {
      notify((error as Error).message);
    }
  };

  const handleResendVerification = async () => {
    try {
      const response = await invoiceApi.resendVerification(authForm.email);
      if (response.verificationCode) {
        setVerificationCode(response.verificationCode);
      }
      notify(response.message);
    } catch (error) {
      notify((error as Error).message);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await invoiceApi.remove(id);
      setSavedList((prev) => prev.filter((item) => item.id !== id));
      if (invoice.id === id) setInvoice((prev) => ({ ...prev, id: undefined }));
      notify("Invoice deleted.");
    } catch (err) {
      notify((err as Error).message);
    }
  };

  const createInvoiceFromClient = (source: InvoiceData) => {
    const today = new Date();
    const issueDate = today.toISOString().split("T")[0];
    const dueDate = new Date(today);
    dueDate.setDate(dueDate.getDate() + 14);

    const invoiceNumbers = savedList
      .map((item) => item.invoiceNumber.match(/(\d+)$/)?.[1])
      .filter((value): value is string => Boolean(value))
      .map(Number)
      .filter((value) => Number.isFinite(value));
    const nextNumber =
      invoiceNumbers.length > 0 ? Math.max(...invoiceNumbers) + 1 : 1;

    setInvoice({
      ...source,
      id: undefined,
      invoiceNumber: `INV-${String(nextNumber).padStart(3, "0")}`,
      issueDate,
      dueDate: dueDate.toISOString().split("T")[0],
      discountAmount: 0,
      notes: "",
      items: [
        {
          id: crypto.randomUUID(),
          description: "",
          quantity: 1,
          unitPrice: 0,
        },
      ],
    });
    setShowHistory(false);
    notify(`Started a new invoice for ${source.client.company || source.client.name || "this client"}.`);
  };

  const recentClients = Array.from(
    savedList.reduce((clients, item) => {
      const key = (
        item.client.email ||
        item.client.vatNumber ||
        item.client.company ||
        item.client.name ||
        item.id ||
        ""
      ).toLowerCase();
      if (!key || !clients.has(key)) clients.set(key, item);
      return clients;
    }, new Map<string, InvoiceData>()).values(),
  );

  return (
    <div
      className={`${isDarkTheme ? "dark-theme" : ""} min-h-screen bg-slate-100`}
    >
      <Navbar
        userName={auth?.user.name}
        isAdmin={auth?.user.role === "ADMIN"}
        isSaving={isSaving}
        isDarkTheme={isDarkTheme}
        onToggleTheme={() => setIsDarkTheme((current) => !current)}
        onOpenHelp={() => setShowHelp(true)}
        onPrint={() => window.print()}
        onResetSample={() =>
          setInvoice({ ...DEFAULT_INVOICE_DATA, id: undefined })
        }
        onClearBlank={() => setInvoice(BLANK_INVOICE)}
        onSaveCloud={handleSaveCloud}
        onOpenHistory={() => {
          fetchSavedInvoices();
          setShowHistory(true);
        }}
        onOpenAdmin={() => setShowAdmin(true)}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogout={() => {
          clearStoredAuth();
          setAuth(null);
          setSavedList([]);
          notify("Signed out.");
        }}
      />

      {showHelp && (
        <div className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="help-title"
                className="text-lg font-bold text-slate-900"
              >
                G-Invoicer guide
              </h2>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                aria-label="Close guide"
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 text-sm text-slate-700">
              <section>
                <h3 className="mb-2 font-semibold text-slate-900">
                  Creating an invoice
                </h3>
                <ul className="list-disc space-y-1 pl-5">
                  <li>
                    Enter your business and client details in the first two
                    panels.
                  </li>
                  <li>
                    Set the invoice number, currency, dates, and payment terms.
                  </li>
                  <li>
                    Add line items, then set tax, discount, banking details, and
                    notes.
                  </li>
                  <li>
                    The document preview updates as you edit. Use Print / PDF
                    to print or save a PDF.
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-slate-900">
                  Saving and accounts
                </h3>
                <p>
                  Your current edits stay in the page until you save them. Sign
                  in or register, then choose Save to Cloud. Saved invoices
                  belong to your account and can be reopened from Saved
                  Invoices.
                </p>
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-slate-900">
                  How the project works
                </h3>
                <ul className="list-disc space-y-1 pl-5">
                  <li>
                    React and Vite power this editor and its live preview.
                  </li>
                  <li>
                    The Express server provides REST API endpoints and checks
                    signed-in requests.
                  </li>
                  <li>
                    PostgreSQL stores accounts and saved invoices; Prisma
                    handles database access.
                  </li>
                  <li>
                    Passwords are stored as bcrypt hashes. The theme preference
                    is saved in this browser.
                  </li>
                </ul>
              </section>
            </div>
          </section>
        </div>
      )}

      {statusMessage && (
        <div className="no-print fixed right-5 bottom-5 z-50 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {statusMessage}
        </div>
      )}

      <SplitWorkspace
        editor={
          <>
            <BusinessDetailsForm
              business={invoice.business}
              onChange={(business) => updateInvoice({ business })}
            />
            <ClientDetailsForm
              client={invoice.client}
              onChange={(client) => updateInvoice({ client })}
            />
            <InvoiceMetaForm invoice={invoice} onChange={updateInvoice} />
            <LineItemsTable
              items={invoice.items}
              currency={invoice.currency}
              onChange={(items) => updateInvoice({ items })}
            />
            <TotalsAndNotesForm invoice={invoice} onChange={updateInvoice} />
          </>
        }
        preview={<InvoicePreview invoice={invoice} totals={totals} />}
      />

      <footer className="border-t border-slate-200 px-4 py-4 text-center text-xs text-slate-500">
        Groenewaldt™
      </footer>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {showEmailVerification
                  ? "Verify your email"
                  : resetToken
                  ? "Choose a new password"
                  : showResetRequest
                    ? "Reset your password"
                    : isRegister
                      ? "Create Account"
                      : "Sign In to Cloud Storage"}
              </h3>
              <button
                onClick={() => setShowAuthModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {showEmailVerification ? (
              <form onSubmit={handleVerifyEmailCode} className="space-y-3">
                <p className="text-sm text-slate-600">
                  Enter the 6-digit code sent to {authForm.email || "your email"}.
                  You can also use the verification link in the email.
                  The code expires after 10 minutes. Verification and sign-in
                  attempts are limited to 10 per 15-minute window for each email address.
                </p>
                <InputField
                  label="6-digit verification code"
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) =>
                    setVerificationCode(
                      e.target.value.replace(/\D/g, "").slice(0, 6),
                    )
                  }
                />
                <Button type="submit" className="w-full">
                  Verify email
                </Button>
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="w-full text-center text-xs text-blue-600 hover:underline"
                >
                  Resend verification email
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmailVerification(false)}
                  className="w-full text-center text-xs text-slate-500 hover:underline"
                >
                  Back
                </button>
              </form>
            ) : resetToken ? (
              <form onSubmit={handlePasswordReset} className="space-y-3">
                <InputField
                  label="New password"
                  type="password"
                  required
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                />
                <Button type="submit" className="w-full">
                  Update password
                </Button>
              </form>
            ) : showResetRequest ? (
              <form onSubmit={handlePasswordResetRequest} className="space-y-3">
                <InputField
                  label="Email"
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, email: e.target.value })
                  }
                />
                <Button type="submit" className="w-full">
                  Send reset link
                </Button>
                <button
                  type="button"
                  onClick={() => setShowResetRequest(false)}
                  className="w-full text-center text-xs text-blue-600 hover:underline"
                >
                  Back to sign in
                </button>
              </form>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {isRegister && (
                <InputField
                  label="Full Name"
                  required
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, name: e.target.value })
                  }
                />
                )}
                <InputField
                  label="Email"
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, email: e.target.value })
                  }
                />
                <InputField
                  label="Password"
                  type="password"
                  required
                  minLength={isRegister ? 8 : 1}
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, password: e.target.value })
                  }
                />
                <Button type="submit" className="w-full">
                  {isRegister ? "Register" : "Sign In"}
                </Button>
              </form>
            )}
            {!resetToken && !showResetRequest && !showEmailVerification && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowResetRequest(true);
                    setIsRegister(false);
                  }}
                  className="mt-3 w-full text-center text-xs text-blue-600 hover:underline"
                >
                  Forgot password?
                </button>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="mt-2 w-full text-center text-xs text-blue-600 hover:underline"
                  >
                    Resend verification email
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsRegister(!isRegister)}
                  className="mt-4 w-full text-center text-xs text-blue-600 hover:underline"
                >
                  {isRegister
                    ? "Already have an account? Sign in"
                    : "Need an account? Register"}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Saved Invoices Drawer */}
      {showHistory && (
        <div className="no-print fixed inset-0 z-50 flex justify-end bg-slate-900/40">
          <div className="flex h-full w-full max-w-lg flex-col bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Saved Cloud Invoices
              </h3>
              <button
                onClick={() => setShowHistory(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto">
              {recentClients.length > 0 && (
                <section>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Recent clients
                  </h4>
                  <div className="space-y-2">
                    {recentClients.map((item) => (
                      <div
                        key={`client-${item.id || item.client.email}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {item.client.company || item.client.name || "Unnamed Client"}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {item.client.email || item.client.vatNumber || "No email"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => createInvoiceFromClient(item)}
                          className="shrink-0 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          New invoice
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Saved documents
                </h4>
                <div className="space-y-2">
                  {savedList.length === 0 ? (
                    <p className="text-xs text-slate-500">No saved invoices yet.</p>
                  ) : (
                    savedList.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setInvoice({ ...item });
                            setShowHistory(false);
                          }}
                          className="min-w-0 text-left"
                        >
                          <p className="text-sm font-semibold text-slate-900">
                            {item.invoiceNumber}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {item.client.company ||
                              item.client.name ||
                              "Unnamed Client"}{" "}
                            • {item.issueDate}
                          </p>
                        </button>
                        {item.id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSaved(item.id!)}
                            aria-label={`Delete ${item.invoiceNumber}`}
                            className="shrink-0 rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
      {showAdmin && <AdminDashboard onClose={() => setShowAdmin(false)} />}
    </div>
  );
}

export default App;
