/**
 * Market data for the UI.
 *
 * SAMPLE DATA: every value here is a placeholder copied from the design
 * mockups so the screens can be built and reviewed. Feature 1, 3 and 5 replace
 * these exports with live CoinGecko / CoinPaprika / exchange-rate calls; keep
 * the same shapes and the components won't need to change.
 */

export type Category = "Layer 1" | "Stablecoin" | "Exchange" | "Payments" | "Meme";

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
}

export const IS_SAMPLE_DATA = true;

/** When the sample prices were "taken": 2 Dec 2026, 14:00 UTC */
export const SAMPLE_AS_OF = Date.UTC(2026, 11, 2, 14, 0);

export const USD_PKR = { rate: 280.4, updatedAt: "14:00" };

export const START_CASH = 10_000;

function coin(
  id: string,
  symbol: string,
  name: string,
  category: Category,
  price: number,
  change24h: number,
  marketCap: number,
  volume24h: number,
  ath: number,
): Omit<Coin, "rank"> {
  const swing = Math.max(Math.abs(change24h), 0.02) / 100;
  return {
    id,
    symbol,
    name,
    category,
    price,
    change24h,
    marketCap,
    volume24h,
    low24h: price * (1 - swing - 0.006),
    high24h: price * (1 + swing * 0.15 + 0.003),
    circulatingSupply: marketCap / price,
    ath,
  };
}

export const COINS: Coin[] = [
  coin("bitcoin", "BTC", "Bitcoin", "Layer 1", 96420.18, 2.31, 1.909e12, 38.2e9, 108135),
  coin("ethereum", "ETH", "Ethereum", "Layer 1", 3612.4, -1.12, 435.1e9, 19.6e9, 4878.26),
  coin("tether", "USDT", "Tether", "Stablecoin", 1.0002, 0.01, 138.4e9, 61.3e9, 1.32),
  coin("ripple", "XRP", "XRP", "Payments", 2.41, -3.27, 137.9e9, 8.8e9, 3.4),
  coin("solana", "SOL", "Solana", "Layer 1", 212.75, 5.84, 101.2e9, 6.4e9, 263.21),
  coin("binancecoin", "BNB", "BNB", "Exchange", 688.1, 0.42, 99.3e9, 1.9e9, 793.35),
  coin("dogecoin", "DOGE", "Dogecoin", "Meme", 0.3812, 7.9, 56.1e9, 4.2e9, 0.7316),
  coin("usd-coin", "USDC", "USD Coin", "Stablecoin", 0.9999, -0.01, 41.7e9, 7.1e9, 1.17),
  coin("cardano", "ADA", "Cardano", "Layer 1", 1.04, -0.85, 36.6e9, 1.2e9, 3.09),
  coin("avalanche-2", "AVAX", "Avalanche", "Layer 1", 44.3, -2.4, 18.2e9, 0.9e9, 144.96),
]
  .sort((a, b) => b.marketCap - a.marketCap)
  .map((c, i) => ({ ...c, rank: i + 1 }));

export const DEFAULT_COIN_ID = "bitcoin";

const BY_ID = new Map(COINS.map((c) => [c.id, c]));

export function getCoin(id: string): Coin | undefined {
  return BY_ID.get(id);
}

/* ---------------------------------------------------------------------------
   Price history (sample). Deterministic per coin + range, so server and
   client render the same numbers.
   ------------------------------------------------------------------------- */

export type Range = "24h" | "7d" | "30d";

export const RANGES: Record<
  Range,
  { label: string; name: string; points: number; stepHours: number; interval: string }
> = {
  "24h": { label: "24H", name: "24 hours", points: 48, stepHours: 0.5, interval: "30-minute" },
  "7d": { label: "7D", name: "7 days", points: 42, stepHours: 4, interval: "4-hour" },
  "30d": { label: "30D", name: "30 days", points: 60, stepHours: 12, interval: "12-hour" },
};

export interface PricePoint {
  t: number;
  price: number;
}

function seedOf(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 233280;
  return h;
}

/** Random walk that starts at 1, ends at 1 + trend, with wiggle `amp`. */
function walk(seed: number, n: number, trendPct: number, amp: number) {
  let s = (seed * 7919) % 233280;
  let v = 0;
  const raw: number[] = [];
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    v += s / 233280 - 0.5;
    raw.push(v);
  }
  const a = raw[0];
  const b = raw[n - 1];
  return raw.map((x, i) => {
    const t = i / (n - 1);
    return 1 + (x - a - (b - a) * t) * amp + (trendPct / 100) * t;
  });
}

export function getPriceHistory(c: Coin, range: Range): PricePoint[] {
  const r = RANGES[range];
  const stable = c.category === "Stablecoin";
  const trend = stable ? 0 : range === "24h" ? c.change24h : c.change24h * (range === "7d" ? 1.7 : 3.2);
  const amp = stable ? 0.0004 : range === "24h" ? 0.02 : range === "7d" ? 0.035 : 0.06;
  const vals = walk(seedOf(c.id + range), r.points, trend, amp);
  const last = vals[vals.length - 1];
  return vals.map((v, i) => ({
    t: SAMPLE_AS_OF - (r.points - 1 - i) * r.stepHours * 3_600_000,
    price: (v / last) * c.price,
  }));
}

/** 7-day sparkline values (28 points). */
export function getSparkline(c: Coin): number[] {
  const stable = c.category === "Stablecoin";
  return walk(seedOf(c.id), 28, stable ? 0 : c.change24h * 1.7, stable ? 0.0004 : 0.012);
}
