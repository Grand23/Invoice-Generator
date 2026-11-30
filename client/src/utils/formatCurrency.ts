import { CurrencyCode } from "../types/invoice";

/** Formats amounts with locale conventions appropriate to each supported currency. */
const LOCALE_MAP: Record<CurrencyCode, string> = {
  ZAR: "en-ZA",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
};

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(LOCALE_MAP[currency] || "en-ZA", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}
