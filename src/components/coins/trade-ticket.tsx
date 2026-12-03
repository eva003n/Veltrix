"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Check } from "lucide-react";
import type { Coin } from "@/lib/market";
import { computeBook, heldQty, newEntryId, useLedger, type Side } from "@/lib/portfolio";
import { formatMoney, formatQty, parseAmount, todayIso } from "@/lib/format";
import { Row } from "@/components/ui/bits";

/**
 * Paper trade form (DESIGN.md §7.2 / §8.3). Amounts are in USD; the order
 * fills at the live price and is written to the ledger in localStorage.
 */
export default function TradeTicket({
  coin,
  initialSide = "buy",
  onPlaced,
}: {
  coin: Coin;
  initialSide?: Side;
  /** Called with a summary after an order is logged */
  onPlaced?: (summary: string) => void;
}) {
  const amountId = useId();
  const helpId = useId();
  const [ledger, setLedger] = useLedger();
  const [side, setSide] = useState<Side>(initialSide);
  const [amount, setAmount] = useState("250");
  const [placed, setPlaced] = useState<string | null>(null);

  const book = computeBook(ledger);
  const held = heldQty(book, coin.id);
  const isBuy = side === "buy";
  const usd = parseAmount(amount);
  const qty = Number.isFinite(usd) ? usd / coin.price : 0;
  const cap = isBuy ? Math.max(book.cash, 0) : held * coin.price;

  let error = "";
  if (!Number.isFinite(usd) || usd <= 0) error = "Enter an amount greater than zero.";
  else if (isBuy && usd > book.cash + 1e-9)
    error = `Not enough paper cash. You have ${formatMoney(book.cash)} available.`;
  else if (!isBuy && qty > held + 1e-9)
    error =
      held > 0
        ? `You only hold ${formatQty(held)} ${coin.symbol} (${formatMoney(held * coin.price)}).`
        : `You don't hold any ${coin.symbol} to sell.`;

  function place() {
    if (error) return;
    setLedger((prev) => [
      ...prev,
      { id: newEntryId(), date: todayIso(), side, coinId: coin.id, qty, price: coin.price },
    ]);
    const summary = `${isBuy ? "Bought" : "Sold"} ${qty.toFixed(4)} ${coin.symbol} at ${formatMoney(coin.price)}.`;
    setPlaced(summary);
    onPlaced?.(summary);
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="seg flex" role="group" aria-label="Order side">
        {(["buy", "sell"] as Side[]).map((s) => (
          <button
            key={s}
            type="button"
            className="seg-btn flex-1 capitalize"
            aria-pressed={side === s}
            onClick={() => {
              setSide(s);
              setPlaced(null);
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <label htmlFor={amountId} className="flex flex-col gap-1.5">
        <span className="label">Amount in USD</span>
        <input
          id={amountId}
          className="field num h-11 text-heading"
          inputMode="decimal"
          value={amount}
          aria-describedby={helpId}
          aria-invalid={!!error}
          onChange={(e) => {
            setAmount(e.target.value);
            setPlaced(null);
          }}
        />
      </label>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["25%", 0.25],
            ["50%", 0.5],
            ["75%", 0.75],
            ["Max", 1],
          ] as const
        ).map(([label, f]) => (
          <button
            key={label}
            type="button"
            className="btn h-8 flex-1 px-2.5 text-caption max-sm:h-11"
            onClick={() => {
              setAmount((Math.floor(cap * f * 100) / 100).toFixed(2));
              setPlaced(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-box bg-raised p-3">
        <Row label="Quantity">
          {qty > 0 ? qty.toFixed(4) : "0"} {coin.symbol}
        </Row>
        <Row label="At live price">{formatMoney(coin.price)}</Row>
        <Row label={isBuy ? "Paper cash available" : "You hold"}>
          {isBuy ? formatMoney(book.cash) : `${formatQty(held)} ${coin.symbol}`}
        </Row>
      </div>

      {error && (
        <p role="alert" className="m-0 text-small text-loss">
          {error}
        </p>
      )}

      <button type="button" className="btn btn-primary h-11.5" disabled={!!error} onClick={place}>
        {isBuy ? "Place paper buy" : "Place paper sell"}
        {!error && ` · ${qty.toFixed(4)} ${coin.symbol}`}
      </button>

      <p id={helpId} className="m-0 text-caption text-muted">
        No real money. Entries are saved to your paper ledger in this browser.
      </p>

      {placed && !onPlaced && (
        <div role="status" className="flex items-start gap-2.5 rounded-box border border-line p-3 text-small">
          <Check size={18} strokeWidth={2.2} aria-hidden="true" className="mt-px flex-none text-gain" />
          <span>
            {placed}{" "}
            <Link href="/portfolio" className="underline underline-offset-2">
              View ledger
            </Link>
          </span>
        </div>
      )}
    </div>
  );
}
