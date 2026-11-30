import { useMemo } from "react";
import { InvoiceData, InvoiceTotals } from "../types/invoice";

/** Derives rounded subtotal, discount, tax, and grand total from the current invoice. */
const roundTwo = (num: number): number =>
  Math.round((num + Number.EPSILON) * 100) / 100;

export function useInvoiceCalculations(invoice: InvoiceData): InvoiceTotals {
  return useMemo(() => {
    const rawSubtotal = invoice.items.reduce((sum, item) => {
      const qty = Math.max(0, Number(item.quantity) || 0);
      const price = Math.max(0, Number(item.unitPrice) || 0);
      return sum + qty * price;
    }, 0);

    const subtotal = roundTwo(rawSubtotal);
    const discount = roundTwo(
      Math.min(subtotal, Math.max(0, Number(invoice.discountAmount) || 0)),
    );
    const taxableAmount = roundTwo(subtotal - discount);
    const taxRate = Math.max(0, Number(invoice.taxRate) || 0);
    const taxAmount = roundTwo(taxableAmount * (taxRate / 100));
    const grandTotal = roundTwo(taxableAmount + taxAmount);

    return {
      subtotal,
      discount,
      taxableAmount,
      taxAmount,
      grandTotal,
    };
  }, [invoice.items, invoice.discountAmount, invoice.taxRate]);
}
