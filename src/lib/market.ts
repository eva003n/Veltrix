/**
 * Market data shapes and constants shared by the server (CoinGecko calls in
 * `coingecko.ts`) and the browser (TanStack Query hooks in `queries.ts`).
 * Pure module: no server-only or client-only imports.
 */

export type Category = "Layer 1" | "Stablecoin" | "Exchange" | "Payments" | "Meme" | "Other";

export interface Coin {
  /** CoinGecko id, used in URLs: /coins/bitcoin */
  id: string;
  symbol: string;
  name: string;
  category: Category;
  rank: number;
  price: number;
  /** 24h change in percent */
  change24h: number;
  marketCap: number;
  volume24h: number;
  low24h: number;
  high24h: number;
  circulatingSupply: number;
  ath: number;
  /** About 28 points across the last 7 days, oldest first */
  sparkline: number[];
  /** When CoinGecko last updated this coin (ms since epoch) */
  updatedAt: number;
}

/**
 * CoinGecko's markets endpoint has no category field, so the chips use this
 * map. Coins not listed here show as "Other".
 */
export const CATEGORY_BY_ID: Record<string, Category> = {
  bitcoin: "Layer 1",
  ethereum: "Layer 1",
  solana: "Layer 1",
  cardano: "Layer 1",
  "avalanche-2": "Layer 1",
  tron: "Layer 1",
  sui: "Layer 1",
  polkadot: "Layer 1",
  "the-open-network": "Layer 1",
  near: "Layer 1",
  hyperliquid: "Layer 1",
  litecoin: "Payments",
  "bitcoin-cash": "Payments",
  ripple: "Payments",
  stellar: "Payments",
  tether: "Stablecoin",
  "usd-coin": "Stablecoin",
  dai: "Stablecoin",
  "ethena-usde": "Stablecoin",
  usds: "Stablecoin",
  "first-digital-usd": "Stablecoin",
  binancecoin: "Exchange",
  "leo-token": "Exchange",
  "crypto-com-chain": "Exchange",
  okb: "Exchange",
  dogecoin: "Meme",
  "shiba-inu": "Meme",
  pepe: "Meme",
};

/**
 * Live data is on in production. In `next dev` it's off by default: the server
 * replays saved CoinGecko responses (.cache/coingecko) and the browser stops
 * polling. Set NEXT_PUBLIC_LIVE_DATA=1 to get live data in dev.
 */
export const LIVE_DATA =
  process.env.NODE_ENV !== "development" || process.env.NEXT_PUBLIC_LIVE_DATA === "1";

/** How many coins the Markets page lists */
export const MARKETS_LIMIT = 10;

export const START_CASH = 10_000;

export const DEFAULT_COIN_ID = "bitcoin";

/** CoinGecko ids are lowercase letters, digits and dashes */
export function isCoinId(id: string) {
  return /^[a-z0-9-]{1,80}$/.test(id);
}

/* ---------------------------------------------------------------------------
   Price history
   ------------------------------------------------------------------------- */

export type Range = "24h" | "7d" | "30d";

export const RANGES: Record<
  Range,
  { label: string; name: string; days: string; points: number; interval: string }
> = {
  // CoinGecko returns 5-minute points for 1 day and hourly points for 2–90 days;
  // the server thins them out to `points`.
  "24h": { label: "24H", name: "24 hours", days: "1", points: 48, interval: "30-minute" },
  "7d": { label: "7D", name: "7 days", days: "7", points: 42, interval: "4-hour" },
  "30d": { label: "30D", name: "30 days", days: "30", points: 60, interval: "12-hour" },
};

export function isRange(x: string | null): x is Range {
  return x != null && x in RANGES;
}

export interface PricePoint {
  t: number;
  price: number;
}

export interface PriceHistory {
  points: PricePoint[];
  fetchedAt: number;
}

export interface UsdPkr {
  /** PKR per 1 USD */
  rate: number;
  fetchedAt: number;
}

/** Body of a failed /api response */
export interface ApiErrorBody {
  error: "rate_limited" | "not_found" | "unavailable" | "bad_request";
  message: string;
  /** Seconds until CoinGecko accepts requests again (rate_limited only) */
  retryAfter?: number;
}

/** Evenly thins `items` to at most `n`, always keeping the last one. */
export function thin<T>(items: T[], n: number): T[] {
  if (items.length <= n) return items;
  const step = (items.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => items[Math.round(i * step)]);
}
