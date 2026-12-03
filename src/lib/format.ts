/** Display formatting rules (DESIGN.md §9). Pure functions, safe anywhere. */

export type DisplayCurrency = "USD" | "PKR";

/** Real minus sign (U+2212), used for every negative value */
export const MINUS = "−";

function toCurrency(usd: number, cur: DisplayCurrency, rate: number) {
  return cur === "PKR" ? usd * rate : usd;
}

function prefix(cur: DisplayCurrency) {
  return cur === "PKR" ? "Rs " : "$";
}

/** $96,420.18 · $0.3812 · Rs 59,655.10 — 2 decimals at or above 1, else 4 */
export function formatMoney(usd: number, cur: DisplayCurrency = "USD", rate = 1) {
  const v = toCurrency(usd, cur, rate);
  const abs = Math.abs(v);
  const d = abs >= 1 || abs === 0 ? 2 : 4;
  const body = abs.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  return (v < 0 ? MINUS : "") + prefix(cur) + body;
}

/** +$62.88 · −Rs 1,204.00 */
export function formatSignedMoney(usd: number, cur: DisplayCurrency = "USD", rate = 1) {
  return (usd < 0 ? MINUS : "+") + formatMoney(Math.abs(usd), cur, rate);
}

/** $1.91T · Rs 28.38T */
export function formatCompact(usd: number, cur: DisplayCurrency = "USD", rate = 1) {
  const v = toCurrency(usd, cur, rate);
  const body = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(Math.abs(v));
  return (v < 0 ? MINUS : "") + prefix(cur) + body;
}

/** +5.84% · −1.12% · 0.00% */
export function formatPct(x: number, digits = 2) {
  const rounded = Number(x.toFixed(digits));
  const sign = rounded > 0 ? "+" : rounded < 0 ? MINUS : "";
  return sign + Math.abs(rounded).toFixed(digits) + "%";
}

/** Weight / share without a sign: 41.3% */
export function formatShare(x: number) {
  return x.toFixed(1) + "%";
}

/** Up to 6 decimals, trailing zeros trimmed: 0.03 · 1,500 */
export function formatQty(q: number) {
  return q.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

/** Tailwind text color for a change value */
export function trendClass(x: number) {
  return x > 0.005 ? "text-gain" : x < -0.005 ? "text-loss" : "text-muted";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Chart labels in UTC: "14:00" (24h), "Nov 26 14:00" (7d), "Nov 26" (30d) */
export function formatChartTime(t: number, style: "time" | "day-time" | "day") {
  const d = new Date(t);
  const hh = String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0");
  const day = MONTHS[d.getUTCMonth()] + " " + d.getUTCDate();
  return style === "time" ? hh : style === "day" ? day : day + " " + hh;
}

/** ISO date for the ledger: 2026-11-28 (local calendar day) */
export function todayIso() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

/** Parse a user-typed number; commas allowed. NaN when empty or invalid. */
export function parseAmount(text: string) {
  const cleaned = text.replace(/,/g, "").trim();
  if (!cleaned) return NaN;
  return Number(cleaned);
}
