/** Implements invoice CRUD and export operations for the authenticated account. */
import { Response, NextFunction } from "express";
import { prisma } from "../config/db";
import { AuthRequest } from "../middleware/authMiddleware";
import { calculateInvoiceTotals } from "../utils/calculateTotals";
import { buildPrintableInvoiceHtml } from "../utils/pdfGenerator";

export async function listInvoices(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const invoices = await prisma.invoice.findMany({
      where: { userId: req.userId },
      orderBy: { updatedAt: "desc" },
    });
    res.json(invoices);
  } catch (err) {
    next(err);
  }
}

export async function getInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const invoiceId = req.params.id;
  if (typeof invoiceId !== "string") {
    res.status(400).json({ message: "Invalid invoice ID." });
    return;
  }

  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, userId: req.userId },
    });
    if (!invoice) {
      res.status(404).json({ message: "Invoice not found." });
      return;
    }
    res.json(invoice);
  } catch (err) {
    next(err);
  }
}

export async function createInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const payload = req.body;
    const totals = calculateInvoiceTotals(
      payload.items,
      payload.discountAmount,
      payload.taxRate,
    );

    const created = await prisma.invoice.create({
      data: {
        userId: req.userId!,
        invoiceNumber: payload.invoiceNumber,
        issueDate: payload.issueDate,
        dueDate: payload.dueDate,
        paymentTerms: payload.paymentTerms || "",
        currency: payload.currency || "ZAR",
        business: payload.business,
        client: payload.client,
        items: payload.items,
        taxRate: Number(payload.taxRate) || 0,
        discountAmount: totals.discount,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        grandTotal: totals.grandTotal,
        notes: payload.notes || "",
        bankingDetails: payload.bankingDetails || "",
      },
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function updateInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const invoiceId = req.params.id;
  if (typeof invoiceId !== "string") {
    res.status(400).json({ message: "Invalid invoice ID." });
    return;
  }

  try {
    const existing = await prisma.invoice.findFirst({
      where: { id: invoiceId, userId: req.userId },
    });
    if (!existing) {
      res.status(404).json({ message: "Invoice not found." });
      return;
    }

    const payload = req.body;
    const totals = calculateInvoiceTotals(
      payload.items,
      payload.discountAmount,
      payload.taxRate,
    );

    const updated = await prisma.invoice.update({
      where: { id: existing.id },
      data: {
        invoiceNumber: payload.invoiceNumber,
        issueDate: payload.issueDate,
        dueDate: payload.dueDate,
        paymentTerms: payload.paymentTerms || "",
        currency: payload.currency || "ZAR",
        business: payload.business,
        client: payload.client,
        items: payload.items,
        taxRate: Number(payload.taxRate) || 0,
        discountAmount: totals.discount,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        grandTotal: totals.grandTotal,
        notes: payload.notes || "",
        bankingDetails: payload.bankingDetails || "",
      },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const invoiceId = req.params.id;
  if (typeof invoiceId !== "string") {
    res.status(400).json({ message: "Invalid invoice ID." });
    return;
  }

  try {
    const existing = await prisma.invoice.findFirst({
      where: { id: invoiceId, userId: req.userId },
    });
    if (!existing) {
      res.status(404).json({ message: "Invoice not found." });
      return;
    }

    await prisma.invoice.delete({ where: { id: existing.id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function exportInvoiceHtml(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const payload = req.body;
    const totals = calculateInvoiceTotals(
      payload.items,
      payload.discountAmount,
      payload.taxRate,
    );
    const html = buildPrintableInvoiceHtml(payload, totals);
    res.type("text/html").send(html);
  } catch (err) {
    next(err);
  }
}
