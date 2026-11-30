/** Defines accepted account and invoice request shapes for API input validation. */
import { z } from "zod";

export const registrationSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const emailSchema = z.object({
  email: z.string().trim().email().max(254),
});

export const tokenSchema = z.object({
  token: z.string().min(64).max(128),
});

export const verificationCodeSchema = z.object({
  email: z.string().trim().email().max(254),
  code: z.string().regex(/^\d{6}$/),
});

export const passwordResetSchema = tokenSchema.extend({
  password: z.string().min(8).max(128),
});

const businessSchema = z.object({
  name: z.string().max(200),
  email: z.string().max(254),
  phone: z.string().max(80),
  address: z.string().max(1000),
  vatNumber: z.string().max(100),
  logoUrl: z.string().max(4_500_000).nullable(),
});

const clientSchema = z.object({
  name: z.string().max(200),
  company: z.string().max(200),
  email: z.string().max(254),
  address: z.string().max(1000),
  vatNumber: z.string().max(100),
});

const lineItemSchema = z.object({
  id: z.string().min(1).max(128),
  description: z.string().max(1000),
  quantity: z.number().finite().min(0),
  unitPrice: z.number().finite().min(0),
});

export const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1).max(100),
  issueDate: z.string().min(1).max(40),
  dueDate: z.string().min(1).max(40),
  paymentTerms: z.string().max(200),
  currency: z.enum(["ZAR", "USD", "EUR", "GBP"]),
  business: businessSchema,
  client: clientSchema,
  items: z.array(lineItemSchema).min(1).max(200),
  taxRate: z.number().finite().min(0),
  discountAmount: z.number().finite().min(0),
  notes: z.string().max(5000),
  bankingDetails: z.string().max(2000),
});
