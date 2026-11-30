import React from "react";
import { CurrencyCode, InvoiceData } from "../../types/invoice";
import { InputField } from "../common/InputField";
import { CurrencySelect } from "../common/CurrencySelect";

/** Edits invoice numbering, issue/due dates, currency, and payment terms. */
interface Props {
  invoice: InvoiceData;
  onChange: (fields: Partial<InvoiceData>) => void;
}

export const InvoiceMetaForm: React.FC<Props> = ({ invoice, onChange }) => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-800">
        3. Invoice Metadata
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InputField
          label="Invoice Number"
          value={invoice.invoiceNumber}
          onChange={(e) => onChange({ invoiceNumber: e.target.value })}
        />
        <CurrencySelect
          value={invoice.currency}
          onChange={(currency: CurrencyCode) => onChange({ currency })}
        />
        <InputField
          label="Issue Date"
          type="date"
          value={invoice.issueDate}
          onChange={(e) => onChange({ issueDate: e.target.value })}
        />
        <InputField
          label="Due Date"
          type="date"
          value={invoice.dueDate}
          onChange={(e) => onChange({ dueDate: e.target.value })}
        />
        <div className="sm:col-span-2">
          <InputField
            label="Payment Terms"
            placeholder="e.g., Due on Receipt, Net 14 Days"
            value={invoice.paymentTerms}
            onChange={(e) => onChange({ paymentTerms: e.target.value })}
          />
        </div>
      </div>
    </section>
  );
};
