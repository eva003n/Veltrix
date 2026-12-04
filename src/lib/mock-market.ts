import "server-only";

import { CATEGORY_BY_ID, MARKETS_LIMIT, RANGES, type Coin, type PriceHistory, type Range, type UsdPkr } from "./market";

/**
 * Offline market data for `next dev` with live data off. Made up but
 * plausible, and stable between reloads (seeded, not random), so UI work
 * never touches CoinGecko.
 */

const SEEDS: [id: string, symbol: string, name: string, price: number, supply: number][] = [
  ["bitcoin", "BTC", "Bitcoin", 97_000, 19_800_000],
  ["ethereum", "ETH", "Ethereum", 3_600, 120_400_000],
  ["tether", "USDT", "Tether", 1, 140_000_000_000],
  ["ripple", "XRP", "XRP", 2.4, 57_000_000_000],
  ["binancecoin", "BNB", "BNB", 690, 144_000_000],
  ["solana", "SOL", "Solana", 220, 480_000_000],
  ["usd-coin", "USDC", "USDC", 1, 42_000_000_000],
  ["dogecoin", "DOGE", "Dogecoin", 0.38, 147_000_000_000],
  ["cardano", "ADA", "Cardano", 1.05, 35_000_000_000],
  ["tron", "TRX", "TRON", 0.25, 86_000_000_000],
  ["avalanche-2", "AVAX", "Avalanche", 45, 410_000_000],
  ["shiba-inu", "SHIB", "Shiba Inu", 0.000024, 589_000_000_000_000],
  ["the-open-network", "TON", "Toncoin", 6.2, 2_550_000_000],
  ["polkadot", "DOT", "Polkadot", 8.9, 1_520_000_000],
  ["litecoin", "LTC", "Litecoin", 120, 75_000_000],
  ["pepe", "PEPE", "Pepe", 0.000019, 420_690_000_000_000],
];

/** Deterministic 0–1 noise from a string and an index */
function noise(seed: string, i: number) {
  let h = 2166136261;
  for (const ch of `${seed}:${i}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10_000) / 10_000;
}

/** A random-walk series ending at `end`, `n` points long */
function walk(seed: string, end: number, n: number, volatility: number) {
  const out = [end];
  for (let i = 1; i < n; i++) out.unshift(out[0] * (1 + (noise(seed, i) - 0.5) * volatility));
  return out;
}

const stable = (id: string) => CATEGORY_BY_ID[id] === "Stablecoin";

function mockCoin(rank: number, [id, symbol, name, price, supply]: (typeof SEEDS)[number]): Coin {
  const vol = stable(id) ? 0.001 : 0.04;
  const sparkline = walk(`${id}:7d`, price, 28, vol);
  const dayAgo = sparkline[sparkline.length - 5];
  return {
    id,
    symbol,
    name,
    category: CATEGORY_BY_ID[id] ?? "Other",
    rank,
    price,
    change24h: ((price - dayAgo) / dayAgo) * 100,
    marketCap: price * supply,
    volume24h: price * supply * (0.02 + noise(id, 99) * 0.08),
    low24h: Math.min(...sparkline.slice(-5)),
    high24h: Math.max(...sparkline.slice(-5)),
    circulatingSupply: supply,
    ath: stable(id) ? 1.01 : price * (1.1 + noise(id, 98)),
    sparkline,
    updatedAt: Date.now(),
  };
}

const ALL = () => SEEDS.map((s, i) => mockCoin(i + 1, s));

export function mockTopCoins(): Coin[] {
  return ALL().slice(0, MARKETS_LIMIT);
}

/** Known ids get mock data; unknown ids are left out, as CoinGecko does. */
export function mockCoinsByIds(ids: string[]): Coin[] {
  return ALL().filter((c) => ids.includes(c.id));
}

export function mockPriceHistory(id: string, range: Range): PriceHistory {
  const end = SEEDS.find((s) => s[0] === id)?.[3] ?? 1;
  const r = RANGES[range];
  const spanMs = Number(r.days) * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const prices = walk(`${id}:${range}`, end, r.points, stable(id) ? 0.001 : 0.02);
  return {
    points: prices.map((price, i) => ({ t: now - spanMs + (spanMs * i) / (r.points - 1), price })),
    fetchedAt: now,
  };
}

export function mockUsdPkr(): UsdPkr {
  return { rate: 280, fetchedAt: Date.now() };
}
