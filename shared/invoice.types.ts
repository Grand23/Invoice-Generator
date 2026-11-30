/** Contracts shared by the browser and server for invoice data and account responses. */
export type CurrencyCode = "ZAR" | "USD" | "EUR" | "GBP";

export interface BusinessDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  vatNumber: string;
  logoUrl: string | null;
}

export interface ClientDetails {
  name: string;
  company: string;
  email: string;
  address: string;
  vatNumber: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  id?: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  paymentTerms: string;
  currency: CurrencyCode;
  business: BusinessDetails;
  client: ClientDetails;
  items: LineItem[];
  taxRate: number;
  discountAmount: number;
  notes: string;
  bankingDetails: string;
  updatedAt?: string;
}

export interface InvoiceTotals {
  subtotal: number;
  discount: number;
  taxableAmount: number;
  taxAmount: number;
  grandTotal: number;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: "USER" | "ADMIN";
    emailVerified: boolean;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  invoiceCount: number;
}
