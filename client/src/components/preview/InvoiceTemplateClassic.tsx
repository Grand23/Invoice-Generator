import React from "react";
import { InvoiceData, InvoiceTotals } from "../../types/invoice";
import { formatCurrency } from "../../utils/formatCurrency";

/** Renders invoice data and calculated totals as a print-friendly A4 document. */
interface Props {
  invoice: InvoiceData;
  totals: InvoiceTotals;
}

export const InvoiceTemplateClassic: React.FC<Props> = ({
  invoice,
  totals,
}) => {
  const { business, client, items, currency } = invoice;

  return (
    <div className="invoice-sheet mx-auto flex min-h-[1050px] w-full max-w-[794px] flex-col justify-between bg-white p-10 text-slate-800 shadow-lg ring-1 ring-slate-200">
      <div>
        <div className="flex items-start justify-between border-b border-slate-200 pb-6">
          <div className="max-w-[55%]">
            {business.logoUrl && (
              <img
                src={business.logoUrl}
                alt={business.name}
                className="mb-3 max-h-16 object-contain"
              />
            )}
            <h1 className="text-lg font-bold text-slate-900">
              {business.name || "Your Company Name"}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {business.address}
            </p>
            <p className="text-xs text-slate-500">
              {business.email} {business.phone ? `• ${business.phone}` : ""}
            </p>
            {business.vatNumber && (
              <p className="mt-1 text-xs font-medium text-slate-600">
                VAT Reg: {business.vatNumber}
              </p>
            )}
          </div>

          <div className="text-right">
            <span className="inline-block rounded bg-blue-50 px-3 py-1 text-2xl font-extrabold tracking-tight text-blue-700">
              TAX INVOICE
            </span>
            <dl className="mt-4 space-y-1 text-xs">
              <div className="flex justify-end gap-3">
                <dt className="font-medium text-slate-500">Invoice #:</dt>
                <dd className="font-semibold text-slate-900">
                  {invoice.invoiceNumber}
                </dd>
              </div>
              <div className="flex justify-end gap-3">
                <dt className="font-medium text-slate-500">Issue Date:</dt>
                <dd className="text-slate-800">{invoice.issueDate}</dd>
              </div>
              <div className="flex justify-end gap-3">
                <dt className="font-medium text-slate-500">Due Date:</dt>
                <dd className="font-semibold text-slate-900">
                  {invoice.dueDate}
                </dd>
              </div>
              {invoice.paymentTerms && (
                <div className="flex justify-end gap-3">
                  <dt className="font-medium text-slate-500">Terms:</dt>
                  <dd className="text-slate-800">{invoice.paymentTerms}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="my-6 rounded-lg bg-slate-50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Bill To
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {client.company || client.name || "Client Name"}
          </p>
          {client.company && client.name && (
            <p className="text-xs text-slate-700">Attn: {client.name}</p>
          )}
          <p className="mt-0.5 text-xs text-slate-600">{client.address}</p>
          <p className="text-xs text-slate-600">{client.email}</p>
          {client.vatNumber && (
            <p className="mt-1 text-xs font-medium text-slate-600">
              Client VAT: {client.vatNumber}
            </p>
          )}
        </div>

        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b-2 border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <th className="py-2.5 pr-4">Description</th>
              <th className="w-20 py-2.5 text-right">Qty</th>
              <th className="w-28 py-2.5 text-right">Unit Price</th>
              <th className="w-32 py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {items.map((item) => {
              const amount =
                (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
              return (
                <tr key={item.id}>
                  <td className="py-3 pr-4 font-medium text-slate-800">
                    {item.description || "Untitled Item"}
                  </td>
                  <td className="py-3 text-right text-slate-600">
                    {item.quantity}
                  </td>
                  <td className="py-3 text-right text-slate-600">
                    {formatCurrency(item.unitPrice, currency)}
                  </td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    {formatCurrency(amount, currency)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <div className="w-72 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(totals.subtotal, currency)}
              </span>
            </div>

            {totals.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatCurrency(totals.discount, currency)}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-600">
              <span>VAT / Tax ({invoice.taxRate}%)</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(totals.taxAmount, currency)}
              </span>
            </div>

            <div className="flex justify-between border-t-2 border-slate-900 pt-2.5 text-sm font-bold text-slate-900">
              <span>Total Due ({currency})</span>
              <span className="text-blue-700">
                {formatCurrency(totals.grandTotal, currency)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 text-xs sm:grid-cols-2">
        <div>
          <h4 className="font-bold uppercase tracking-wider text-slate-500">
            Banking Details
          </h4>
          <pre className="mt-1.5 whitespace-pre-wrap font-sans leading-relaxed text-slate-700">
            {invoice.bankingDetails}
          </pre>
        </div>
        <div>
          <h4 className="font-bold uppercase tracking-wider text-slate-500">
            Notes
          </h4>
          <p className="mt-1.5 leading-relaxed text-slate-600">
            {invoice.notes}
          </p>
        </div>
      </div>
    </div>
  );
};
