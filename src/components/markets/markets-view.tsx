"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, Link2, Search } from "lucide-react";
import { COINS, IS_SAMPLE_DATA, USD_PKR, getSparkline, type Category, type Coin } from "@/lib/market";
import { formatPct, formatShare, trendClass } from "@/lib/format";
import { useMoney } from "@/lib/use-money";
import { useCurrency } from "@/lib/currency";
import { toggleId, useWatchlist } from "@/lib/watchlist";
import { CoinBadge, Sparkline, StarButton, StatusPill } from "@/components/ui/bits";
import ConverterCard from "./converter-card";
import PortfolioSnapshot from "./portfolio-snapshot";

/* ---------------------------------------------------------------------------
   URL state (DESIGN.md §10). Only non-default values are written.
   ------------------------------------------------------------------------- */

type SortKey = "mcap" | "price" | "change" | "volume";

const SORTS: { key: SortKey; label: string; mobileLabel: string; field: keyof Coin }[] = [
  { key: "mcap", label: "Market cap", mobileLabel: "Market cap", field: "marketCap" },
  { key: "price", label: "Price", mobileLabel: "Price", field: "price" },
  { key: "change", label: "24h %", mobileLabel: "24h change", field: "change24h" },
  { key: "volume", label: "Volume", mobileLabel: "Volume", field: "volume24h" },
];

const CATEGORIES: { key: string; label: string; category?: Category }[] = [
  { key: "all", label: "All" },
  { key: "watchlist", label: "★ Watchlist" },
  { key: "layer 1", label: "Layer 1", category: "Layer 1" },
  { key: "stablecoin", label: "Stablecoins", category: "Stablecoin" },
  { key: "exchange", label: "Exchange", category: "Exchange" },
  { key: "payments", label: "Payments", category: "Payments" },
  { key: "meme", label: "Meme", category: "Meme" },
];

interface View {
  q: string;
  cat: string;
  sort: SortKey;
  dir: "asc" | "desc";
  /** null = not in the URL, use the saved watchlist */
  watch: string[] | null;
}

function readView(params: URLSearchParams): View {
  const sort = params.get("sort");
  const cat = params.get("cat");
  const watch = params.get("watch");
  return {
    q: params.get("q") ?? "",
    cat: CATEGORIES.some((c) => c.key === cat) ? cat! : "all",
    sort: SORTS.some((s) => s.key === sort) ? (sort as SortKey) : "mcap",
    dir: params.get("dir") === "asc" ? "asc" : "desc",
    watch: watch == null ? null : watch.split(",").filter((id) => COINS.some((c) => c.id === id)),
  };
}

function viewQuery(v: View & { watch: string[] }, currency: string) {
  const p = new URLSearchParams();
  if (v.q) p.set("q", v.q);
  if (v.cat !== "all") p.set("cat", v.cat);
  if (v.sort !== "mcap") p.set("sort", v.sort);
  if (v.dir !== "desc") p.set("dir", "asc");
  if (v.watch.length) p.set("watch", v.watch.join(","));
  if (currency === "PKR") p.set("cur", "pkr");
  // Keep commas and spaces readable in the shared link
  const s = p.toString().replace(/%2C/g, ",").replace(/\+/g, "%20");
  return s ? `?${s}` : "";
}

/* ------------------------------------------------------------------------- */

export default function MarketsView() {
  const params = useSearchParams();
  const view = readView(params);
  const { money, compact, currency } = useMoney();
  const [, setCurrency] = useCurrency();
  const [saved, setSaved] = useWatchlist();
  const watch = view.watch ?? saved;
  const [copied, setCopied] = useState(false);

  // A shared link with ?cur=pkr switches the display currency once
  const urlCur = params.get("cur");
  useEffect(() => {
    if (urlCur === "pkr") setCurrency("PKR");
  }, [urlCur, setCurrency]);

  const query = viewQuery({ ...view, watch }, currency);

  function update(patch: Partial<View>) {
    const next = { ...view, watch, ...patch } as View & { watch: string[] };
    window.history.replaceState(null, "", `${window.location.pathname}${viewQuery(next, currency)}`);
    setCopied(false);
  }

  function toggleWatch(id: string) {
    const next = toggleId(watch, id);
    setSaved(next);
    update({ watch: next });
  }

  function sortBy(key: SortKey) {
    // Same column again reverses; a new column starts high → low
    update(key === view.sort ? { dir: view.dir === "desc" ? "asc" : "desc" } : { sort: key, dir: "desc" });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname + query);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const rows = useMemo(() => {
    const q = view.q.trim().toLowerCase();
    const cat = CATEGORIES.find((c) => c.key === view.cat);
    const field = SORTS.find((s) => s.key === view.sort)!.field;
    return COINS.filter((c) => {
      if (view.cat === "watchlist" && !watch.includes(c.id)) return false;
      if (cat?.category && c.category !== cat.category) return false;
      if (!q) return true;
      return [c.name, c.symbol, c.category].some((f) => f.toLowerCase().includes(q));
    }).sort((a, b) => {
      const d = (a[field] as number) - (b[field] as number);
      return view.dir === "desc" ? -d : d;
    });
  }, [view.q, view.cat, view.sort, view.dir, watch]);

  const totals = useMemo(() => {
    const cap = COINS.reduce((s, c) => s + c.marketCap, 0);
    return {
      cap,
      volume: COINS.reduce((s, c) => s + c.volume24h, 0),
      btcShare: ((COINS.find((c) => c.symbol === "BTC")?.marketCap ?? 0) / cap) * 100,
      gainers: COINS.filter((c) => c.change24h > 0.005).length,
      losers: COINS.filter((c) => c.change24h < -0.005).length,
    };
  }, []);

  const sortLabel = SORTS.find((s) => s.key === view.sort)!.label.toLowerCase();
  const dirWords = view.dir === "desc" ? "high to low" : "low to high";
  const DirIcon = view.dir === "desc" ? ArrowDown : ArrowUp;
  const watchEmpty = view.cat === "watchlist" && watch.length === 0;

  const empty = (
    <div className="flex flex-col items-center gap-2.5 px-6 py-12 text-center">
      <div className="font-display text-heading font-semibold">
        {watchEmpty ? "Your watchlist is empty" : `No coins match “${view.q}”`}
      </div>
      <p className="m-0 max-w-105 text-muted">
        {watchEmpty
          ? "Select the star next to any coin to pin it here. Your watchlist is saved in the link, so you can share it."
          : "Search checks each coin’s name, symbol and category. Try “sol”, “BTC” or “stablecoin”."}
      </p>
      <button type="button" className="btn" onClick={() => update({ q: "", cat: "all" })}>
        Clear search and filters
      </button>
    </div>
  );

  return (
    <div className="flex flex-wrap items-start gap-6">
      <section aria-labelledby="mk-h" className="flex min-w-0 flex-[999_1_640px] flex-col gap-3.5 sm:gap-5">
        {/* Title + status */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:items-end">
          <div>
            <h1 id="mk-h" className="m-0 text-kpi sm:text-title">
              Markets
            </h1>
            <p className="m-0 mt-1 hidden text-muted sm:block">Top 10 cryptocurrencies by market cap</p>
          </div>
          <StatusPill kind={IS_SAMPLE_DATA ? "info" : "live"}>
            {IS_SAMPLE_DATA ? "Sample data · live API not connected" : "Live · updated 12s ago"}
          </StatusPill>
        </div>

        {/* Summary tiles: 2 on phones, 4 on wider screens */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(180px,1fr))] sm:gap-3">
          <Tile label="Top-10 market cap">{compact(totals.cap)}</Tile>
          <Tile label="24h volume">{compact(totals.volume)}</Tile>
          <Tile label="BTC share of top 10" className="hidden sm:block">
            {formatShare(totals.btcShare)}
          </Tile>
          <Tile label="Gainers / losers (24h)" className="hidden sm:block">
            <span className="text-gain">{totals.gainers}</span> <span className="text-faint">/</span>{" "}
            <span className="text-loss">{totals.losers}</span>
          </Tile>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-3.5 sm:rounded-card sm:border sm:border-line sm:bg-surface sm:p-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative block flex-[1_1_280px]">
              <span className="sr-only">Search coins</span>
              <Search
                size={18}
                strokeWidth={2}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                className="field pl-10 max-sm:h-11"
                placeholder="Search name, symbol or category"
                value={view.q}
                onChange={(e) => update({ q: e.target.value })}
              />
            </label>
            <div className="hidden flex-wrap items-center gap-2 sm:flex">
              <span className="label" id="sort-lbl">
                Sort by
              </span>
              <div className="seg" role="group" aria-labelledby="sort-lbl">
                {SORTS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className="seg-btn"
                    aria-pressed={view.sort === s.key}
                    onClick={() => update({ sort: s.key, dir: "desc" })}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn px-3"
                aria-label={`Sort direction: ${dirWords}. Activate to reverse.`}
                onClick={() => update({ dir: view.dir === "desc" ? "asc" : "desc" })}
              >
                <DirIcon size={16} strokeWidth={2} aria-hidden="true" />
                {view.dir === "desc" ? "High → low" : "Low → high"}
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter by category"
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {CATEGORIES.map((c) => {
              const count =
                c.key === "all"
                  ? COINS.length
                  : c.key === "watchlist"
                    ? watch.length
                    : COINS.filter((x) => x.category === c.category).length;
              return (
                <button
                  key={c.key}
                  type="button"
                  className="chip"
                  aria-pressed={view.cat === c.key}
                  onClick={() => update({ cat: c.key })}
                >
                  {c.label}
                  <span className="num text-micro opacity-75">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Phone: native select + direction + share */}
          <div className="flex items-center gap-2 sm:hidden">
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-box border border-line bg-surface px-3">
              <span className="label">Sort</span>
              <select
                className="h-10 min-w-0 flex-1 bg-transparent font-medium text-text"
                value={view.sort}
                onChange={(e) => update({ sort: e.target.value as SortKey, dir: "desc" })}
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.mobileLabel}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn w-11 p-0"
              aria-label={`Sort direction: ${dirWords}. Activate to reverse.`}
              onClick={() => update({ dir: view.dir === "desc" ? "asc" : "desc" })}
            >
              <DirIcon size={18} strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" className="btn h-11 px-3" onClick={copyLink} aria-label="Copy link to this view">
              <Link2 size={16} strokeWidth={2} aria-hidden="true" />
              {copied ? "Copied" : "Share"}
            </button>
          </div>

          {/* Desktop share row */}
          <div className="hidden flex-wrap items-center gap-2.5 border-t border-line pt-3.5 sm:flex">
            <Link2 size={16} strokeWidth={2} aria-hidden="true" className="flex-none text-muted" />
            <code className="num min-w-0 flex-[1_1_260px] text-caption break-all text-text">/{query}</code>
            <span className="text-caption text-muted">Search, sort and watchlist are saved in the link</span>
            <button type="button" className="btn h-8.5" onClick={copyLink}>
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
        </div>

        {/* Desktop table */}
        <div className="card hidden overflow-hidden sm:block">
          <div className="overflow-x-auto">
            <table className="data-table min-w-235 [&_td]:h-15.5">
              <caption className="sr-only">
                Top cryptocurrencies, sorted by {sortLabel}, {dirWords}
              </caption>
              <thead>
                <tr>
                  <th className="w-13 pr-0 pl-2">
                    <span className="sr-only">Watchlist</span>
                  </th>
                  <th className="w-11 pl-0 text-left">#</th>
                  <th className="text-left">Coin</th>
                  {(["price", "change", "mcap", "volume"] as SortKey[]).map((key) => {
                    const on = view.sort === key;
                    const label = { price: "Price", change: "24h", mcap: "Market cap", volume: "Volume 24h" }[key];
                    return (
                      <th key={key} aria-sort={on ? (view.dir === "desc" ? "descending" : "ascending") : "none"}>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 py-1.5 hover:text-text"
                          onClick={() => sortBy(key)}
                        >
                          {label}
                          <span aria-hidden="true">{on ? (view.dir === "desc" ? " ↓" : " ↑") : ""}</span>
                        </button>
                      </th>
                    );
                  })}
                  <th>Last 7 days</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td className="pr-0 pl-2">
                      <StarButton pinned={watch.includes(c.id)} name={c.name} onToggle={() => toggleWatch(c.id)} />
                    </td>
                    <td className="num pl-0 text-left text-muted">{c.rank}</td>
                    <td className="text-left">
                      <Link href={`/coins/${c.id}`} className="inline-flex items-center gap-3">
                        <CoinBadge symbol={c.symbol} />
                        <span className="flex flex-col">
                          <span className="font-semibold">{c.name}</span>
                          <span className="text-caption text-muted">
                            {c.symbol} · {c.category}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="num">{money(c.price)}</td>
                    <td className={`num ${trendClass(c.change24h)}`}>{formatPct(c.change24h)}</td>
                    <td className="num">{compact(c.marketCap)}</td>
                    <td className="num">{compact(c.volume24h)}</td>
                    <td>
                      <Sparkline
                        values={getSparkline(c)}
                        trend={c.change24h}
                        label={`${c.name} 7-day trend, ${c.change24h >= 0 ? "rising" : "falling"}`}
                      />
                    </td>
                    <td>
                      <Link href={`/coins/${c.id}`} className="btn h-8.5">
                        Trade
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && empty}
        </div>

        {/* Phone list */}
        <section
          aria-label={`Coins, sorted by ${sortLabel}, ${dirWords}`}
          className="-mx-4 border-t border-line bg-surface sm:hidden"
        >
          <div className="flex justify-between border-b border-line py-2 pr-4 pl-13 text-micro text-muted">
            <span>Coin</span>
            <span>Price · 24h</span>
          </div>
          {rows.map((c) => (
            <div key={c.id} className="flex min-h-17 items-center gap-1 border-b border-line pr-4 pl-1">
              <StarButton pinned={watch.includes(c.id)} name={c.name} onToggle={() => toggleWatch(c.id)} />
              <Link href={`/coins/${c.id}`} className="flex min-h-17 min-w-0 flex-1 items-center gap-2.5">
                <CoinBadge symbol={c.symbol} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold">{c.name}</span>
                  <span className="truncate text-caption text-muted">
                    {c.rank} · {c.symbol} · {compact(c.marketCap)}
                  </span>
                </span>
                <Sparkline
                  small
                  values={getSparkline(c)}
                  trend={c.change24h}
                  label={`${c.name} 7-day trend, ${c.change24h >= 0 ? "rising" : "falling"}`}
                />
                <span className="flex min-w-23 flex-none flex-col items-end">
                  <span className="num text-small font-medium">{money(c.price)}</span>
                  <span className={`num text-caption ${trendClass(c.change24h)}`}>{formatPct(c.change24h)}</span>
                </span>
              </Link>
            </div>
          ))}
          {rows.length === 0 && empty}
        </section>
        <p className="num m-0 text-micro break-all text-muted sm:hidden">/{query}</p>
      </section>

      <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
        <ConverterCard />
        <PortfolioSnapshot />
      </aside>
    </div>
  );
}

function Tile({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`card p-3 sm:p-4 ${className}`}>
      <div className="label">{label}</div>
      <div className="num mt-0.5 text-card-title font-medium sm:mt-1.5 sm:text-stat">{children}</div>
    </div>
  );
}

/** Same footer note on every Markets view */
export const MARKETS_FOOTER = `Market data: CoinGecko, CoinPaprika fallback · 1 USD = Rs ${USD_PKR.rate.toFixed(2)}`;
