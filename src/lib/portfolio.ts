"use client";

import { createLocalStore } from "./local-store";
import { START_CASH, getCoin } from "./market";

export type Side = "buy" | "sell";

export interface LedgerEntry {
  id: string;
  /** ISO day, 2026-11-28 */
  date: string;
  side: Side;
  coinId: string;
  qty: number;
  /** USD per coin */
  price: number;
}

function isEntry(x: unknown): x is LedgerEntry {
  if (!x || typeof x !== "object") return false;
  const e = x as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.date === "string" &&
    (e.side === "buy" || e.side === "sell") &&
    typeof e.coinId === "string" &&
    typeof e.qty === "number" &&
    typeof e.price === "number"
  );
}

const EMPTY: LedgerEntry[] = [];

const ledgerStore = createLocalStore<LedgerEntry[]>(
  "veltrix-ledger",
  (raw) => (Array.isArray(raw) ? raw.filter(isEntry) : EMPTY),
  EMPTY,
);

export const useLedger = ledgerStore.useValue;

export function newEntryId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2);
}

/** Oldest first; same day keeps the order entries were logged in. */
function chronological(entries: LedgerEntry[]) {
  return entries
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (a.e.date < b.e.date ? -1 : a.e.date > b.e.date ? 1 : a.i - b.i))
    .map(({ e }) => e);
}

/** Newest first, for the ledger table. */
export function newestFirst(entries: LedgerEntry[]) {
  return chronological(entries).reverse();
}

export interface Holding {
  coinId: string;
  qty: number;
  /** Total cost of the open quantity */
  cost: number;
  avgEntry: number;
  livePrice: number;
  value: number;
  pnl: number;
  pnlPct: number;
  weight: number;
}

export interface Book {
  holdings: Holding[];
  cash: number;
  invested: number;
  total: number;
  pnl: number;
  pnlPct: number;
  /** False when a sell exceeds the quantity held or cash goes negative */
  valid: boolean;
}

/**
 * Replays the ledger (DESIGN.md §7.3):
 * - average entry = cost of open quantity ÷ open quantity; sells reduce cost at the current average
 * - weight = holding value ÷ (holdings + cash)
 * - unrealized P&L % = live price ÷ average entry − 1
 */
export function computeBook(entries: LedgerEntry[]): Book {
  const pos = new Map<string, { qty: number; cost: number }>();
  let cash = START_CASH;
  let valid = true;

  for (const e of chronological(entries)) {
    const p = pos.get(e.coinId) ?? { qty: 0, cost: 0 };
    if (e.side === "buy") {
      p.qty += e.qty;
      p.cost += e.qty * e.price;
      cash -= e.qty * e.price;
    } else {
      if (e.qty > p.qty + 1e-9) valid = false;
      const avg = p.qty > 0 ? p.cost / p.qty : 0;
      p.cost -= avg * Math.min(e.qty, p.qty);
      p.qty -= e.qty;
      cash += e.qty * e.price;
    }
    pos.set(e.coinId, p);
  }
  if (cash < -1e-6) valid = false;

  const open = [...pos.entries()].filter(([id, p]) => p.qty > 1e-9 && getCoin(id));
  const invested = open.reduce((s, [id, p]) => s + p.qty * getCoin(id)!.price, 0);
  const cost = open.reduce((s, [, p]) => s + p.cost, 0);
  const total = invested + cash;

  const holdings: Holding[] = open
    .map(([coinId, p]) => {
      const livePrice = getCoin(coinId)!.price;
      const avgEntry = p.cost / p.qty;
      const value = p.qty * livePrice;
      return {
        coinId,
        qty: p.qty,
        cost: p.cost,
        avgEntry,
        livePrice,
        value,
        pnl: value - p.cost,
        pnlPct: (livePrice / avgEntry - 1) * 100,
        weight: total > 0 ? (value / total) * 100 : 0,
      };
    })
    .sort((a, b) => b.value - a.value);

  return {
    holdings,
    cash,
    invested,
    total,
    pnl: invested - cost,
    pnlPct: cost > 0 ? (invested / cost - 1) * 100 : 0,
    valid,
  };
}

/** Quantity of a coin held right now */
export function heldQty(book: Book, coinId: string) {
  return book.holdings.find((h) => h.coinId === coinId)?.qty ?? 0;
}
