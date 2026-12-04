"use client";

import { useId, useState } from "react";
import { ArrowDownUp } from "lucide-react";
import { clockTime, useUsdPkr } from "@/lib/queries";
import { parseAmount } from "@/lib/format";

const QUICK = {
  usd: [10, 100, 500, 1000],
  pkr: [1000, 10000, 50000, 100000],
};

function fmt(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** USD ↔ PKR converter (DESIGN.md §7.1 rail card, §8.3 Convert). */
export default function ConverterCard() {
  const inputId = useId();
  const [fromUsd, setFromUsd] = useState(true);
  const [amount, setAmount] = useState("100");

  const { data: fx, error, refetch } = useUsdPkr();
  const rate = fx?.rate;

  const n = parseAmount(amount);
  const valid = Number.isFinite(n) && n >= 0;
  const result = valid && rate ? (fromUsd ? n * rate : n / rate) : NaN;

  function swap() {
    // Carry the result over so the numbers stay meaningful
    setAmount(Number.isFinite(result) ? (Math.round(result * 100) / 100).toString() : fromUsd ? "28000" : "100");
    setFromUsd(!fromUsd);
  }

  return (
    <section id="converter" aria-labelledby="conv-h" className="card flex flex-col gap-3.5 p-4.5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="conv-h" className="m-0 text-card-title">
          Currency converter
        </h2>
        <span className="tag num">USD/PKR</span>
      </div>

      <label htmlFor={inputId} className="flex flex-col gap-1.5">
        <span className="label">{fromUsd ? "Amount in USD" : "Amount in PKR"}</span>
        <input
          id={inputId}
          className="field num h-11 text-heading"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-invalid={!valid}
        />
      </label>

      <div className="flex flex-wrap gap-2">
        {(fromUsd ? QUICK.usd : QUICK.pkr).map((q) => (
          <button
            key={q}
            type="button"
            className="btn h-8 flex-1 px-2 text-caption"
            onClick={() => setAmount(String(q))}
          >
            {fromUsd ? "$" : "Rs "}
            {q.toLocaleString("en-US")}
          </button>
        ))}
      </div>

      <button type="button" className="btn h-8.5 self-start" onClick={swap}>
        <ArrowDownUp size={16} strokeWidth={2} aria-hidden="true" />
        Swap direction
      </button>

      <div className="flex flex-col gap-1.5">
        <span className="label">{fromUsd ? "Equals in PKR" : "Equals in USD"}</span>
        <output htmlFor={inputId} className="num text-kpi font-medium break-all">
          {Number.isFinite(result) ? (fromUsd ? "Rs " : "$") + fmt(result) : "—"}
        </output>
      </div>
      {!valid && (
        <p role="alert" className="m-0 text-small text-loss">
          Enter a number, like 100 or 1,250.50.
        </p>
      )}

      {fx ? (
        <p className="m-0 text-caption text-muted">
          <span className="num">1 USD = Rs {fx.rate.toFixed(2)}</span> ·{" "}
          <span className="num">Rs 1 = ${(1 / fx.rate).toFixed(6)}</span> · CoinGecko rate, updated{" "}
          {clockTime(fx.fetchedAt)}. May lag the interbank rate.
          {error && " Couldn’t refresh it just now."}
        </p>
      ) : error ? (
        <p className="m-0 text-caption text-loss">
          Couldn&apos;t load the USD/PKR rate.{" "}
          <button type="button" className="underline underline-offset-2" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      ) : (
        <p className="m-0 text-caption text-muted">Loading the USD/PKR rate…</p>
      )}
    </section>
  );
}
