/** Computes server-authoritative invoice totals from validated line items and rates. */
import { InvoiceTotals, LineItem } from "../../../shared/invoice.types";

const roundTwo = (num: number): number =>
  Math.round((num + Number.EPSILON) * 100) / 100;

export function calculateInvoiceTotals(
  items: LineItem[],
  discountAmount: number,
  taxRate: number,
): InvoiceTotals {
  const rawSubtotal = (Array.isArray(items) ? items : []).reduce(
    (sum, item) => {
      const qty = Math.max(0, Number(item.quantity) || 0);
      const price = Math.max(0, Number(item.unitPrice) || 0);
      return sum + qty * price;
    },
    0,
  );

  const subtotal = roundTwo(rawSubtotal);
  const discount = roundTwo(
    Math.min(subtotal, Math.max(0, Number(discountAmount) || 0)),
  );
  const taxableAmount = roundTwo(subtotal - discount);
  const safeTaxRate = Math.max(0, Number(taxRate) || 0);
  const taxAmount = roundTwo(taxableAmount * (safeTaxRate / 100));
  const grandTotal = roundTwo(taxableAmount + taxAmount);

  return {
    subtotal,
    discount,
    taxableAmount,
    taxAmount,
    grandTotal,
  };
}
