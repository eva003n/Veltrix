"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Coin } from "@/lib/market";
import { type Side } from "@/lib/portfolio";
import { useBook } from "@/lib/use-book";
import { useCoin } from "@/lib/queries";
import { formatPct, formatQty, formatShare, trendClass } from "@/lib/format";
import { useMoney } from "@/lib/use-money";
import { toggleId, useWatchlist } from "@/lib/watchlist";
import { CoinBadge, Row, StarButton } from "@/components/ui/bits";
import Sheet from "@/components/ui/sheet";
import PageSkeleton from "@/components/ui/page-skeleton";
import { LiveStatus, LoadError, StaleBanner } from "@/components/ui/data-state";
import PriceChart from "./price-chart";
import TradeTicket from "./trade-ticket";

/** Coin detail (DESIGN.md §7.2, mobile §8.3): live coin from CoinGecko by id. */
export default function CoinView({ id }: { id: string }) {
  const query = useCoin(id);

  if (query.data === undefined) {
    return query.error ? (
      <LoadError error={query.error} onRetry={() => query.refetch()} title="Couldn’t load this coin" />
    ) : (
      <PageSkeleton />
    );
  }

  if (query.data === null) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <h1 className="m-0 text-heading">Coin not found</h1>
        <p className="m-0 max-w-105 text-muted">
          CoinGecko has no coin with the id <span className="num">“{id}”</span>.
        </p>
        <Link href="/" className="btn">
          Browse markets
        </Link>
      </div>
    );
  }

  return (
    <CoinDetail
      coin={query.data}
      status={<LiveStatus updatedAt={query.dataUpdatedAt} error={query.error} />}
      banner={<StaleBanner error={query.error} updatedAt={query.dataUpdatedAt} onRetry={() => query.refetch()} />}
    />
  );
}

function CoinDetail({ coin, status, banner }: { coin: Coin; status: React.ReactNode; banner: React.ReactNode }) {
  const { money, compact, signed } = useMoney();
  const [watch, setWatch] = useWatchlist();
  const { book } = useBook();
  const [sheetSide, setSheetSide] = useState<Side | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const pinned = watch.includes(coin.id);
  const position = book.holdings.find((h) => h.coinId === coin.id);
  const fromAth = (coin.price / coin.ath - 1) * 100;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const stats: [string, string][] = [
    ["Market cap", compact(coin.marketCap)],
    ["Volume (24h)", compact(coin.volume24h)],
    ["24h low / high", `${money(coin.low24h)} / ${money(coin.high24h)}`],
    ["Circulating supply", `${compact(coin.circulatingSupply).replace(/^(\$|Rs )/, "")} ${coin.symbol}`],
    ["All-time high", money(coin.ath)],
    ["From all-time high", formatPct(fromAth)],
  ];

  const positionCard = (
      <section aria-label="Your position" className="card flex flex-col gap-2.5 p-4.5">
        <h2 className="m-0 text-[16px] sm:text-card-title">Your position</h2>
        {position ? (
          <>
            <Row label="Holding">
              {formatQty(position.qty)} {coin.symbol}
            </Row>
            <Row label="Avg entry price">{money(position.avgEntry)}</Row>
            <Row label="Market value">{money(position.value)}</Row>
            <Row label="Unrealized P&L">
              <span className={position.pnl >= 0 ? "text-gain" : "text-loss"}>
                {signed(position.pnl)} ({formatPct(position.pnlPct)})
              </span>
            </Row>
            <Row label="Portfolio weight">{formatShare(position.weight)}</Row>
          </>
        ) : (
          <p className="m-0 text-small text-muted">
            You don&apos;t hold any {coin.symbol} yet. Place a paper buy to open a position.
          </p>
        )}
      </section>
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="hidden text-small text-muted sm:block">
          <Link href="/" className="hover:text-text">
            Markets
          </Link>{" "}
          <span aria-hidden="true">/</span>{" "}
          <span aria-current="page" className="text-text">
            {coin.name}
          </span>
        </nav>
        {status}
      </div>
      {banner}

      {/* Coin header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="hidden sm:block">
            <CoinBadge symbol={coin.symbol} size="lg" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="m-0 text-kpi sm:text-coin-title">{coin.name}</h1>
              <span className="tag">{coin.symbol}</span>
              <span className="tag">Rank #{coin.rank}</span>
              {coin.category !== "Other" && <span className="tag">{coin.category}</span>}
            </div>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
              <span className="num text-title font-medium sm:text-hero">{money(coin.price)}</span>
              <span className={`num text-lead ${trendClass(coin.change24h)}`}>
                {formatPct(coin.change24h)} (24h)
              </span>
            </div>
          </div>
        </div>
        <StarButton pinned={pinned} name={coin.name} onToggle={() => setWatch(toggleId(watch, coin.id))}>
          <span className="max-sm:sr-only">{pinned ? "On watchlist" : "Add to watchlist"}</span>
        </StarButton>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_620px] flex-col gap-5">
          <PriceChart coin={coin} />

          {/* Phone: position comes before stats */}
          <div className="sm:hidden">{positionCard}</div>

          <section aria-labelledby="st-h" className="card overflow-hidden">
            <h2 id="st-h" className="m-0 p-4 text-[16px] sm:text-card-title">
              Market stats
            </h2>
            <dl className="m-0 grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
              {stats.map(([label, value]) => (
                <div key={label} className="border-t border-line px-4 py-3.5">
                  <dt className="label">{label}</dt>
                  <dd className="num m-0 mt-1 text-body sm:text-card-title">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="hidden min-w-0 flex-[1_1_320px] flex-col gap-5 sm:flex">
          <section aria-labelledby="tk-h" className="card flex flex-col gap-3.5 p-4.5">
            <div className="flex items-center justify-between">
              <h2 id="tk-h" className="m-0 text-card-title">
                Paper trade
              </h2>
              <span className="tag">Simulated</span>
            </div>
            <TradeTicket coin={coin} />
          </section>
          {positionCard}
        </aside>
      </div>

      {/* Phone: sticky Sell / Buy bar above the tab bar, opens the trade sheet */}
      <div className="fixed inset-x-0 bottom-20 z-20 grid grid-cols-2 gap-2.5 border-t border-line bg-surface px-4 py-3 sm:hidden">
        <button type="button" className="btn h-12.5 border-loss text-loss" onClick={() => setSheetSide("sell")}>
          Sell
        </button>
        <button type="button" className="btn btn-primary h-12.5" onClick={() => setSheetSide("buy")}>
          Buy
        </button>
      </div>

      <Sheet open={sheetSide !== null} onClose={() => setSheetSide(null)} title={`Paper trade · ${coin.symbol}`}>
        {sheetSide && (
          <TradeTicket
            key={sheetSide}
            coin={coin}
            initialSide={sheetSide}
            onPlaced={(summary) => {
              setSheetSide(null);
              setToast(summary);
            }}
          />
        )}
      </Sheet>

      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-40 z-40 flex animate-toast-in items-center justify-between gap-3 rounded-box bg-text px-4 py-3 text-small text-bg sm:hidden"
        >
          <span>{toast}</span>
          <Link href="/portfolio" className="font-semibold underline underline-offset-2">
            Ledger
          </Link>
        </div>
      )}
    </div>
  );
}
