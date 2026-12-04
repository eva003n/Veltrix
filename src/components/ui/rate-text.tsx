"use client";

import { useUsdPkr } from "@/lib/queries";

/** "1 USD = Rs 280.40" for the top bar; a dash until the rate loads. */
export default function RateText() {
  const { data } = useUsdPkr();
  return (
    <span className="num hidden text-caption text-muted sm:inline">
      1 USD = Rs {data ? data.rate.toFixed(2) : "—"}
    </span>
  );
}
