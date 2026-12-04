"use client";

import { useMemo } from "react";
import { useCurrency } from "./currency";
import { formatCompact, formatMoney, formatSignedMoney } from "./format";
import { useUsdPkr } from "./queries";

/**
 * Money formatters bound to the display currency the user picked. Values are
 * stored in USD; PKR uses the live CoinGecko rate, and shows "Rs —" until the
 * rate has loaded.
 */
export function useMoney() {
  const [currency] = useCurrency();
  const { data } = useUsdPkr();
  const rate = data?.rate;

  return useMemo(() => {
    const pending = currency === "PKR" && !rate;
    const r = rate ?? 1;
    return {
      currency,
      rate,
      money: (usd: number) => (pending ? "Rs —" : formatMoney(usd, currency, r)),
      signed: (usd: number) => (pending ? "Rs —" : formatSignedMoney(usd, currency, r)),
      compact: (usd: number) => (pending ? "Rs —" : formatCompact(usd, currency, r)),
    };
  }, [currency, rate]);
}
