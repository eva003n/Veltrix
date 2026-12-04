"use client";

import { useState } from "react";
import { Download, Ellipsis, Plus, Trash2 } from "lucide-react";
import { START_CASH } from "@/lib/market";
import { computeBook, newestFirst, type LedgerEntry } from "@/lib/portfolio";
import { useBook } from "@/lib/use-book";
import { formatMoney, formatPct, formatQty, formatShare } from "@/lib/format";
import { useMoney } from "@/lib/use-money";
import { CoinBadge, SideBadge, WeightBar } from "@/components/ui/bits";
import Sheet from "@/components/ui/sheet";
import LogEntryForm from "./log-entry-form";

const PALETTE = ["bg-alloc-1", "bg-alloc-2", "bg-alloc-3", "bg-alloc-4", "bg-alloc-5", "bg-alloc-6"];

/** Paper portfolio (DESIGN.md §7.3, mobile §8.3). */
export default function PortfolioView() {
  const { ledger, setLedger, book, coins } = useBook();
  const getCoin = (id: string) => coins.map.get(id);
  const { money, signed } = useMoney();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const rows = newestFirst(ledger);
  const pnlClass = book.pnl >= 0 ? "text-gain" : "text-loss";
  const cashWeight = book.total > 0 ? (Math.max(book.cash, 0) / book.total) * 100 : 0;

  const alloc = [
    ...book.holdings.map((h, i) => ({
      key: h.coinId,
      label: getCoin(h.coinId)?.symbol ?? h.coinId,
      weight: h.weight,
      color: PALETTE[i % PALETTE.length],
    })),
    { key: "cash", label: "Cash", weight: cashWeight, color: "bg-alloc-cash" },
  ];

  function remove(entry: LedgerEntry) {
    const next = ledger.filter((e) => e.id !== entry.id);
    if (!computeBook(next).valid) {
      setDeleteError("Can’t delete that buy: a later sell depends on it. Delete the sell first.");
      return;
    }
    setDeleteError("");
    setLedger(next);
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ startCash: START_CASH, ledger }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "veltrix-portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function reset() {
    if (window.confirm("Reset your paper portfolio? This deletes every ledger entry in this browser.")) {
      setLedger([]);
      setDeleteError("");
    }
  }

  function startLogging() {
    if (window.matchMedia("(max-width: 639px)").matches) setSheetOpen(true);
    else document.getElementById("log-form")?.querySelector<HTMLElement>("button, select, input")?.focus();
  }

  const entryLabel = (e: LedgerEntry) =>
    `Delete ${e.side} of ${formatQty(e.qty)} ${getCoin(e.coinId)?.symbol ?? e.coinId} on ${e.date}`;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Title + actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:items-end">
        <div>
          <h1 className="m-0 text-kpi sm:text-title">Paper portfolio</h1>
          <p className="m-0 mt-1 text-small text-muted sm:text-body">
            Started with {formatMoney(START_CASH).replace(".00", "")} in paper cash · saved in this browser only
          </p>
        </div>
        <div className="hidden flex-wrap gap-2 sm:flex">
          <button type="button" className="btn" onClick={exportJson} disabled={ledger.length === 0}>
            <Download size={16} strokeWidth={2} aria-hidden="true" />
            Export JSON
          </button>
          <button type="button" className="btn btn-ghost text-loss" onClick={reset} disabled={ledger.length === 0}>
            Reset portfolio
          </button>
        </div>
        <details className="relative sm:hidden">
          <summary className="btn w-11 list-none p-0 [&::-webkit-details-marker]:hidden" aria-label="More actions">
            <Ellipsis size={18} aria-hidden="true" />
          </summary>
          <div className="card absolute top-12 right-0 z-20 flex w-48 flex-col p-1.5">
            <button type="button" className="btn btn-ghost h-11 justify-start border-0" onClick={exportJson}>
              <Download size={16} aria-hidden="true" />
              Export JSON
            </button>
            <button type="button" className="btn btn-ghost h-11 justify-start border-0 text-loss" onClick={reset}>
              Reset portfolio
            </button>
          </div>
        </details>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] sm:gap-3">
        <Kpi label="Total value" note="Holdings + paper cash" className="col-span-2 sm:col-span-1">
          {money(book.total)}
        </Kpi>
        <Kpi
          label="Unrealized P&L"
          className="col-span-2 sm:col-span-1"
          note={<span className={`num ${pnlClass}`}>{signed(book.pnl)}</span>}
        >
          <span className={pnlClass}>{formatPct(book.pnlPct)}</span>
        </Kpi>
        <Kpi label="Paper cash" note={`${formatShare(cashWeight)} of portfolio`}>
          {money(book.cash)}
        </Kpi>
        <Kpi label="Holdings" note={`${ledger.length} ledger ${ledger.length === 1 ? "entry" : "entries"}`}>
          {book.holdings.length}
        </Kpi>
      </div>

      {ledger.length === 0 ? (
        <section className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
          <h2 className="m-0 text-heading">Start with {formatMoney(START_CASH).replace(".00", "")} in paper money</h2>
          <p className="m-0 max-w-110 text-muted">
            Log a buy to open your first position. Veltrix tracks your average entry, weight and live P&amp;L. No
            real money, no account.
          </p>
          <button type="button" className="btn btn-primary" onClick={startLogging}>
            Log first trade
          </button>
        </section>
      ) : (
        <section aria-labelledby="al-h" className="card flex flex-col gap-3.5 p-4 sm:p-4.5">
          <h2 id="al-h" className="m-0 text-[16px] sm:text-card-title">
            Allocation
          </h2>
          <div
            role="img"
            aria-label={`Allocation: ${alloc.map((a) => `${a.label} ${formatShare(a.weight)}`).join(", ")}`}
            className="flex h-3.5 gap-0.5 overflow-hidden rounded-[4px]"
          >
            {alloc
              .filter((a) => a.weight > 0)
              .map((a) => (
                <span key={a.key} className={a.color} style={{ flex: `${a.weight} 1 0` }} />
              ))}
          </div>
          <ul className="m-0 grid list-none grid-cols-3 gap-x-5 gap-y-2 p-0 text-small sm:flex sm:flex-wrap">
            {alloc.map((a) => (
              <li key={a.key} className="inline-flex items-center gap-2">
                <span className={`size-2.5 flex-none rounded-[3px] ${a.color}`} aria-hidden="true" />
                {a.label} <span className="num text-muted">{formatShare(a.weight)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-start gap-5">
        {/* Holdings */}
        <section aria-labelledby="hd-h" className="card min-w-0 flex-[999_1_620px] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            <h2 id="hd-h" className="m-0 text-[16px] sm:text-card-title">
              Holdings
            </h2>
            <span className="text-caption text-muted">
              {book.missingPrices
                ? coins.error
                  ? "Live prices unavailable · valued at cost"
                  : "Loading live prices…"
                : "Live CoinGecko prices"}
            </span>
          </div>
          {book.holdings.length === 0 ? (
            <p className="m-0 border-t border-line px-6 py-10 text-center text-muted">
              No open positions. Log a buy to start tracking P&amp;L.
            </p>
          ) : (
            <>
              <div className="hidden overflow-x-auto sm:block">
                <table className="data-table min-w-205">
                  <caption className="sr-only">Open positions</caption>
                  <thead>
                    <tr>
                      <th className="text-left">Asset</th>
                      <th>Quantity</th>
                      <th>Avg entry</th>
                      <th>Live price</th>
                      <th>Value</th>
                      <th>Weight</th>
                      <th>Unrealized P&amp;L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {book.holdings.map((h) => {
                      const c = getCoin(h.coinId) ?? { name: h.coinId, symbol: h.coinId.toUpperCase() };
                      const cls = h.pnl >= 0 ? "text-gain" : "text-loss";
                      return (
                        <tr key={h.coinId}>
                          <td className="text-left">
                            <span className="inline-flex items-center gap-2.5">
                              <CoinBadge symbol={c.symbol} />
                              <span className="flex flex-col">
                                <span className="font-semibold">{c.name}</span>
                                <span className="text-caption text-muted">{c.symbol}</span>
                              </span>
                            </span>
                          </td>
                          <td className="num">{formatQty(h.qty)}</td>
                          <td className="num">{money(h.avgEntry)}</td>
                          <td className="num">{h.priced ? money(h.livePrice) : "—"}</td>
                          <td className="num">{money(h.value)}</td>
                          <td className="num">
                            <span className="inline-flex items-center gap-2.5">
                              <WeightBar pct={h.weight} />
                              {formatShare(h.weight)}
                            </span>
                          </td>
                          <td className={`num ${cls}`}>
                            <div>{formatPct(h.pnlPct)}</div>
                            <div className="text-caption">{signed(h.pnl)}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <ul className="m-0 list-none p-0 sm:hidden">
                {book.holdings.map((h) => {
                  const c = getCoin(h.coinId) ?? { name: h.coinId, symbol: h.coinId.toUpperCase() };
                  return (
                    <li key={h.coinId} className="flex flex-col gap-2 border-t border-line px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <CoinBadge symbol={c.symbol} />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate font-semibold">{c.name}</span>
                          <span className="num truncate text-caption text-muted">
                            {formatQty(h.qty)} {c.symbol} · avg {money(h.avgEntry)}
                          </span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="num text-small font-medium">{money(h.value)}</span>
                          <span className={`num text-caption ${h.pnl >= 0 ? "text-gain" : "text-loss"}`}>
                            {formatPct(h.pnlPct)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 text-caption text-muted">
                        <WeightBar pct={h.weight} className="flex-1" />
                        <span className="num">{formatShare(h.weight)} of portfolio</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>

        {/* Log an entry (desktop; phones use the sheet) */}
        <section
          id="log-form"
          aria-labelledby="ne-h"
          className="card hidden min-w-0 flex-[1_1_320px] flex-col gap-3.5 p-4.5 sm:flex"
        >
          <h2 id="ne-h" className="m-0 text-card-title">
            Log an entry
          </h2>
          <LogEntryForm />
        </section>
      </div>

      {/* Ledger */}
      {rows.length > 0 && (
        <section aria-labelledby="lg-h" className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            <h2 id="lg-h" className="m-0 text-[16px] sm:text-card-title">
              Ledger
            </h2>
            <span className="text-caption text-muted">Newest first · stored in localStorage</span>
          </div>
          <div className="hidden overflow-x-auto sm:block">
            <table className="data-table min-w-180">
              <caption className="sr-only">Paper trades, newest first</caption>
              <thead>
                <tr>
                  <th className="text-left">Date</th>
                  <th className="text-left">Side</th>
                  <th className="text-left">Asset</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th className="w-16">
                    <span className="sr-only">Delete</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => {
                  const c = getCoin(e.coinId);
                  return (
                    <tr key={e.id}>
                      <td className="num text-left text-muted">{e.date}</td>
                      <td className="text-left">
                        <SideBadge side={e.side} />
                      </td>
                      <td className="text-left font-medium">
                        {c?.name ?? e.coinId} <span className="font-normal text-muted">{c?.symbol}</span>
                      </td>
                      <td className="num">{formatQty(e.qty)}</td>
                      <td className="num">{money(e.price)}</td>
                      <td className="num">{money(e.qty * e.price)}</td>
                      <td className="px-2">
                        <DeleteButton label={entryLabel(e)} onClick={() => remove(e)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ul className="m-0 list-none p-0 sm:hidden">
            {rows.map((e) => {
              const c = getCoin(e.coinId);
              return (
                <li key={e.id} className="flex items-center gap-2.5 border-t border-line py-2 pr-1 pl-4">
                  <SideBadge side={e.side} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="num truncate text-small font-medium">
                      {formatQty(e.qty)} {c?.symbol}
                    </span>
                    <span className="num truncate text-caption text-muted">
                      {e.date} · @ {money(e.price)}
                    </span>
                  </div>
                  <span className="num text-small">{money(e.qty * e.price)}</span>
                  <DeleteButton label={entryLabel(e)} onClick={() => remove(e)} />
                </li>
              );
            })}
          </ul>
          {deleteError && (
            <p role="alert" className="m-0 border-t border-line px-4 py-3 text-small text-loss">
              {deleteError}
            </p>
          )}
        </section>
      )}

      {/* Phone: floating "+ Log entry" above the tab bar */}
      <button
        type="button"
        className="btn btn-primary fixed right-4 bottom-24 z-20 h-12 rounded-full px-5 shadow-[0_6px_20px_rgb(0_0_0/0.35)] sm:hidden"
        onClick={() => setSheetOpen(true)}
      >
        <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
        Log entry
      </button>
      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Log an entry">
        {sheetOpen && <LogEntryForm onLogged={() => setSheetOpen(false)} />}
      </Sheet>
    </div>
  );
}

function Kpi({
  label,
  note,
  className = "",
  children,
}: {
  label: string;
  note: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`card p-3 sm:p-4 ${className}`}>
      <div className="label">{label}</div>
      <div className="num mt-1 text-stat font-medium sm:mt-1.5 sm:text-kpi">{children}</div>
      <div className="text-caption text-muted">{note}</div>
    </div>
  );
}

function DeleteButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-grid size-11 place-items-center rounded-icon text-muted transition-colors hover:bg-raised hover:text-loss sm:size-10"
    >
      <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
