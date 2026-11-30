import React from "react";
import { InvoiceData } from "../../types/invoice";
import { InputField } from "../common/InputField";

/** Edits tax, discounts, payment instructions, and notes for the invoice. */
interface Props {
  invoice: InvoiceData;
  onChange: (fields: Partial<InvoiceData>) => void;
}

export const TotalsAndNotesForm: React.FC<Props> = ({ invoice, onChange }) => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-800">
        5. Tax, Discounts & Payment Info
      </h2>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InputField
          label="VAT / Tax Rate (%)"
          type="number"
          min={0}
          max={100}
          step="0.5"
          value={invoice.taxRate}
          onChange={(e) =>
            onChange({ taxRate: parseFloat(e.target.value) || 0 })
          }
        />
        <InputField
          label={`Discount (${invoice.currency})`}
          type="number"
          min={0}
          step="0.01"
          value={invoice.discountAmount}
          onChange={(e) =>
            onChange({ discountAmount: parseFloat(e.target.value) || 0 })
          }
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">
            Banking / EFT Details
          </label>
          <textarea
            rows={4}
            value={invoice.bankingDetails}
            onChange={(e) => onChange({ bankingDetails: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">
            Notes & Terms
          </label>
          <textarea
            rows={2}
            value={invoice.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
};
