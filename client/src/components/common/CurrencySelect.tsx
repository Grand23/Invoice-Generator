import React from "react";
import { CurrencyCode } from "../../types/invoice";

/** Currency picker exposes only the currencies supported by invoice formatting. */
interface CurrencySelectProps {
  value: CurrencyCode;
  onChange: (currency: CurrencyCode) => void;
}

const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: "ZAR", label: "ZAR (R) — South African Rand" },
  { code: "USD", label: "USD ($) — US Dollar" },
  { code: "EUR", label: "EUR (€) — Euro" },
  { code: "GBP", label: "GBP (£) — British Pound" },
];

export const CurrencySelect: React.FC<CurrencySelectProps> = ({
  value,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor="currency-select"
        className="text-xs font-medium text-slate-600"
      >
        Currency
      </label>
      <select
        id="currency-select"
        value={value}
        onChange={(e) => onChange(e.target.value as CurrencyCode)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.label}
          </option>
        ))}
      </select>
    </div>
  );
};
