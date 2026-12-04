"use client";

import { useId, useState } from "react";
import { heldQty, newEntryId, type Side } from "@/lib/portfolio";
import { useBook } from "@/lib/use-book";
import { formatMoney, formatQty, parseAmount, todayIso } from "@/lib/format";

/** "Log an entry" form (DESIGN.md §7.3), also used inside the phone sheet. */
export default function LogEntryForm({ onLogged }: { onLogged?: () => void }) {
  const ids = { coin: useId(), qty: useId(), price: useId() };
  const { setLedger, book, coins } = useBook();
  const [side, setSide] = useState<Side>("buy");
  const [qtyText, setQtyText] = useState("1");
  /** null = follow the live price */
  const [priceText, setPriceText] = useState<string | null>(null);

  // Top coins first, then anything else you hold
  const options = [...coins.map.values()].sort((a, b) => (a.rank || 1e9) - (b.rank || 1e9));
  const [picked, setPicked] = useState<string | null>(null);
  // Default to a coin whose 1-unit price fits the starting cash
  const coinId = picked ?? (coins.map.has("solana") ? "solana" : options[0]?.id) ?? "";
  const coin = coins.map.get(coinId);
  const symbol = coin?.symbol ?? coinId.toUpperCase();
  const livePrice = coin?.price;
  const priceValue = priceText ?? (livePrice != null ? String(livePrice) : "");

  const held = heldQty(book, coinId);
  const isBuy = side === "buy";
  const qty = parseAmount(qtyText);
  const price = parseAmount(priceValue);
  const total = Number.isFinite(qty) && Number.isFinite(price) ? qty * price : 0;

  let error = "";
  if (!coinId) error = coins.error ? "Couldn’t load the coin list. Try again in a moment." : "Loading coins…";
  else if (!(qty > 0) || !(price > 0)) error = "Enter a quantity and price greater than zero.";
  else if (isBuy && total > book.cash + 1e-9)
    error = `Not enough paper cash: this costs ${formatMoney(total)} and you have ${formatMoney(book.cash)}.`;
  else if (!isBuy && qty > held + 1e-9)
    error = `You hold ${formatQty(held)} ${symbol}, so you can’t sell ${formatQty(qty)}.`;

  function add() {
    if (error) return;
    setLedger((prev) => [...prev, { id: newEntryId(), date: todayIso(), side, coinId, qty, price }]);
    onLogged?.();
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="seg flex" role="group" aria-label="Entry side">
        {(["buy", "sell"] as Side[]).map((s) => (
          <button
            key={s}
            type="button"
            className="seg-btn flex-1 capitalize"
            aria-pressed={side === s}
            onClick={() => setSide(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <label htmlFor={ids.coin} className="flex flex-col gap-1.5">
        <span className="label">Coin</span>
        <select
          id={ids.coin}
          className="field max-sm:h-11"
          value={coinId}
          disabled={options.length === 0}
          onChange={(e) => {
            setPicked(e.target.value);
            setPriceText(null);
          }}
        >
          {options.length === 0 && <option value="">Loading coins…</option>}
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.symbol})
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label htmlFor={ids.qty} className="flex flex-col gap-1.5">
          <span className="label">Quantity</span>
          <input
            id={ids.qty}
            className="field num max-sm:h-11"
            inputMode="decimal"
            value={qtyText}
            onChange={(e) => setQtyText(e.target.value)}
          />
        </label>
        <label htmlFor={ids.price} className="flex flex-col gap-1.5">
          <span className="label">Price (USD)</span>
          <input
            id={ids.price}
            className="field num max-sm:h-11"
            inputMode="decimal"
            value={priceValue}
            onChange={(e) => setPriceText(e.target.value)}
          />
        </label>
      </div>

      <button
        type="button"
        className="btn btn-ghost h-8 self-start text-small max-sm:h-11"
        disabled={livePrice == null}
        onClick={() => setPriceText(null)}
      >
        Use live price · {livePrice != null ? formatMoney(livePrice) : "loading"}
      </button>

      <div className="flex justify-between rounded-box bg-raised p-3 text-small">
        <span className="text-muted">{isBuy ? "Total cost" : "Total proceeds"}</span>
        <output className="num">{formatMoney(total)}</output>
      </div>

      {error && (
        <p role="alert" className="m-0 text-small text-loss">
          {error}
        </p>
      )}

      <button type="button" className="btn btn-primary h-11.5" disabled={!!error} onClick={add}>
        {isBuy ? "Log buy of " : "Log sell of "}
        {Number.isFinite(qty) ? formatQty(qty) : 0} {symbol}
      </button>
      <p className="m-0 text-caption text-muted">Dated today. Weight, average entry and P&amp;L update right away.</p>
    </div>
  );
}
