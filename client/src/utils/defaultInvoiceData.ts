import { InvoiceData } from "../types/invoice";

/** Sample invoice used to populate the editor when a user starts a session. */
const today = new Date().toISOString().split("T")[0];
const nextMonth = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  .toISOString()
  .split("T")[0];

export const DEFAULT_INVOICE_DATA: InvoiceData = {
  invoiceNumber: "INV-2026-001",
  issueDate: today,
  dueDate: nextMonth,
  paymentTerms: "Net 14 Days",
  currency: "ZAR",
  business: {
    name: "Apex Digital & Hardware Solutions (Pty) Ltd",
    email: "accounts@apexsolutions.co.za",
    phone: "+27 11 555 0194",
    address: "42 Rivonia Road, Sandton, Johannesburg, 2196",
    vatNumber: "4820194721",
    logoUrl: null,
  },
  client: {
    name: "Thabo Mokoena",
    company: "Highveld Logistics Group",
    email: "procurement@highveldlogistics.co.za",
    address: "18 Commissioner Street, Germiston, 1401",
    vatNumber: "4190283746",
  },
  items: [
    {
      id: "item-1",
      description: "Full-Stack Web Application Setup & UI Architecture",
      quantity: 1,
      unitPrice: 8500,
    },
    {
      id: "item-2",
      description: "Cloud Database & API Integration (PostgreSQL)",
      quantity: 4,
      unitPrice: 1250,
    },
    {
      id: "item-3",
      description: "SSL Security Certificate & Domain Configuration",
      quantity: 1,
      unitPrice: 950,
    },
  ],
  taxRate: 15,
  discountAmount: 500,
  notes:
    "Thank you for your business. Please use the invoice number as your EFT payment reference.",
  bankingDetails:
    "Bank: First National Bank (FNB)\nAccount Name: Apex Digital & Hardware Solutions\nAccount No: 62891044821\nBranch Code: 250655",
};
