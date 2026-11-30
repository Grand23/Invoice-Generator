import React from "react";
import { InvoiceData, InvoiceTotals } from "../../types/invoice";
import { InvoiceTemplateClassic } from "./InvoiceTemplateClassic";

/** Adds preview guidance around the selected printable invoice template. */
interface Props {
  invoice: InvoiceData;
  totals: InvoiceTotals;
}

export const InvoicePreview: React.FC<Props> = ({ invoice, totals }) => {
  return (
    <div className="print-container flex flex-col items-center">
      <div className="no-print mb-3 flex w-full max-w-[794px] items-center justify-between text-xs text-slate-500">
        <span className="font-medium uppercase tracking-wider">
          Live A4 Document Preview
        </span>
        <span>Updates automatically as you type</span>
      </div>
      <InvoiceTemplateClassic invoice={invoice} totals={totals} />
    </div>
  );
};
