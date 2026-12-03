"use client";

import Link from "next/link";
import { getCoin, START_CASH } from "@/lib/market";
import { computeBook, useLedger } from "@/lib/portfolio";
import { formatPct, formatShare } from "@/lib/format";
import { useMoney } from "@/lib/use-money";
import { WeightBar } from "@/components/ui/bits";

/** Markets rail card: total, unrealized P&L, top-3 weights. */
export default function PortfolioSnapshot() {
  const [ledger] = useLedger();
  const { money, signed } = useMoney();
  const book = computeBook(ledger);
  const top = book.holdings.slice(0, 3);

  return (
    <section aria-labelledby="pf-h" className="card flex flex-col gap-3.5 p-4.5">
      <div className="flex items-center justify-between">
        <h2 id="pf-h" className="m-0 text-card-title">
          Paper portfolio
        </h2>
        <span className="tag">Simulated</span>
      </div>

      <div>
        <div className="label">Total value</div>
        <div className="num text-kpi font-medium">{money(book.total)}</div>
        {ledger.length > 0 ? (
          <div className={`num text-small ${book.pnl >= 0 ? "text-gain" : "text-loss"}`}>
            {signed(book.pnl)} ({formatPct(book.pnlPct)}) unrealized
          </div>
        ) : (
          <div className="text-small text-muted">
            {money(START_CASH)} in paper cash, no trades yet
          </div>
        )}
      </div>

      {top.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {top.map((h) => (
            <li key={h.coinId} className="flex flex-col gap-1">
              <div className="flex justify-between text-small">
                <span className="font-medium">{getCoin(h.coinId)?.symbol}</span>
                <span className="num text-muted">{formatShare(h.weight)}</span>
              </div>
              <WeightBar pct={h.weight} className="w-full" />
            </li>
          ))}
        </ul>
      )}

      <Link href="/portfolio" className="btn">
        {ledger.length > 0 ? "Open portfolio" : "Start paper trading"}
      </Link>
    </section>
  );
}
