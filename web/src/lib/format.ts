import { CURRENCIES } from "./types";

export function currencySymbol(code: string): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? "";
}

/** Full currency string, e.g. ₦3,002,854 */
export function formatCurrency(value: number, code = "NGN"): string {
  const sym = currencySymbol(code);
  const rounded = Math.round(value);
  return `${sym}${rounded.toLocaleString("en-US")}`;
}

/** Compact currency, e.g. ₦3.0M / ₦1.2B — great for chart axes & big tiles */
export function formatCompact(value: number, code = "NGN"): string {
  const sym = currencySymbol(code);
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000)
    return `${sign}${sym}${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${sign}${sym}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${sym}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${sym}${Math.round(abs)}`;
}

export function formatPercent(value: number, digits = 1): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

/** Turn a number of months into "6.8 years" / "14 months" style text */
export function formatDuration(months: number): string {
  if (!isFinite(months) || months < 0) return "—";
  if (months < 24) return `${Math.round(months)} month${months === 1 ? "" : "s"}`;
  const years = months / 12;
  return `${years.toFixed(1)} years`;
}

/** Given months from now, produce a "Month YYYY" label. baseDate defaults to a fixed anchor passed in. */
export function monthsToDateLabel(months: number, base: Date): string {
  if (!isFinite(months) || months < 0) return "—";
  const d = new Date(base.getFullYear(), base.getMonth() + Math.round(months), 1);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
