"use client";

import { useMemo } from "react";
import { useCurrency } from "./currency";
import { formatCompact, formatMoney, formatSignedMoney } from "./format";
import { USD_PKR } from "./market";

/** Money formatters bound to the display currency the user picked. */
export function useMoney() {
  const [currency] = useCurrency();
  return useMemo(
    () => ({
      currency,
      money: (usd: number) => formatMoney(usd, currency, USD_PKR.rate),
      signed: (usd: number) => formatSignedMoney(usd, currency, USD_PKR.rate),
      compact: (usd: number) => formatCompact(usd, currency, USD_PKR.rate),
    }),
    [currency],
  );
}
