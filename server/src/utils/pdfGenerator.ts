import { InvoiceData, InvoiceTotals } from "../../../shared/invoice.types";

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

/** Builds printable invoice HTML and escapes user-entered text before embedding it. */
export function buildPrintableInvoiceHtml(
  invoice: InvoiceData,
  totals: InvoiceTotals,
): string {
  const rows = invoice.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;">${escapeHtml(item.description)}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">${item.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">${invoice.currency} ${item.unitPrice.toFixed(2)}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">${invoice.currency} ${(item.quantity * item.unitPrice).toFixed(2)}</td>
      </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
  <html>
    <head><meta charset="utf-8"><title>${escapeHtml(invoice.invoiceNumber)}</title></head>
    <body style="font-family:Arial,sans-serif;padding:40px;color:#1e293b;">
      <h1>TAX INVOICE — ${escapeHtml(invoice.invoiceNumber)}</h1>
      <p><strong>From:</strong> ${escapeHtml(invoice.business.name)} (${escapeHtml(invoice.business.email)})</p>
      <p><strong>Bill To:</strong> ${escapeHtml(invoice.client.company || invoice.client.name)}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:24px;">
        <thead>
          <tr style="background:#f8fafc;">
            <th style="padding:8px;text-align:left;">Description</th>
            <th style="padding:8px;text-align:right;">Qty</th>
            <th style="padding:8px;text-align:right;">Unit Price</th>
            <th style="padding:8px;text-align:right;">Total</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <div style="margin-top:24px;text-align:right;">
        <p>Subtotal: ${invoice.currency} ${totals.subtotal.toFixed(2)}</p>
        <p>VAT (${invoice.taxRate}%): ${invoice.currency} ${totals.taxAmount.toFixed(2)}</p>
        <h3>Total Due: ${invoice.currency} ${totals.grandTotal.toFixed(2)}</h3>
      </div>
    </body>
  </html>`;
}
