"use client";

import { useMemo } from "react";
import { computeBook, useLedger } from "./portfolio";
import { useCoinMap } from "./queries";

/**
 * The paper ledger plus live prices for every coin in it: holdings, cash,
 * P&L and weights, and a coin lookup for names and symbols.
 */
export function useBook() {
  const [ledger, setLedger] = useLedger();
  const ids = useMemo(() => [...new Set(ledger.map((e) => e.coinId))], [ledger]);
  const coins = useCoinMap(ids);
  const book = useMemo(() => computeBook(ledger, coins.map), [ledger, coins.map]);
  return { ledger, setLedger, book, coins };
}
