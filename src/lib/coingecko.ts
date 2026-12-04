import "server-only";

import Coingecko, { APIError } from "@coingecko/coingecko-typescript";
import {
  CATEGORY_BY_ID,
  LIVE_DATA,
  MARKETS_LIMIT,
  RANGES,
  thin,
  type ApiErrorBody,
  type Coin,
  type PriceHistory,
  type Range,
  type UsdPkr,
} from "./market";
import { mockCoinsByIds, mockPriceHistory, mockTopCoins, mockUsdPkr } from "./mock-market";

/**
 * CoinGecko calls, server side only so the API key never reaches the browser.
 * The browser reads these through the /api route handlers.
 *
 * Each read goes through `cached()`, so every visitor shares one upstream
 * request per window and the free-tier limit (about 30 calls a minute) holds.
 * This is a plain in-memory cache rather than `use cache` on purpose: errors
 * thrown inside `use cache` reach the caller as a generic error in
 * production, which would hide CoinGecko's 429 (rate limited) and 404.
 */

const store = new Map<string, { value: unknown; until: number } | { pending: Promise<unknown> }>();

/**
 * With live data off (the `next dev` default) this returns `mock()` and never
 * calls CoinGecko. Otherwise it serves `load()` through the shared cache.
 */
function cached<T>(key: string, ttlMs: number, load: () => Promise<T>, mock: () => T): Promise<T> {
  if (!LIVE_DATA) return Promise.resolve(mock());
  return cachedLive(key, ttlMs, load);
}

async function cachedLive<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && "pending" in hit) return hit.pending as Promise<T>;
  if (hit && hit.until > Date.now()) return hit.value as T;

  const pending = load();
  store.set(key, { pending });
  try {
    const value = await pending;
    store.set(key, { value, until: Date.now() + ttlMs });
    if (store.size > 500) store.delete(store.keys().next().value!);
    return value;
  } catch (e) {
    // Errors aren't cached; the browser keeps its last good copy and shows it as paused
    store.delete(key);
    throw e;
  }
}

const SECOND = 1000;

let client: Coingecko | undefined;

/**
 * Uses COINGECKO_DEMO_API_KEY when it's set (free demo plan, 30 calls/min).
 * Without it, falls back to CoinGecko's keyless public API, which works but
 * has a lower, shared rate limit.
 */
function cg() {
  if (client) return client;
  const key = process.env.COINGECKO_DEMO_API_KEY || null;
  if (!key) console.warn("[coingecko] COINGECKO_DEMO_API_KEY is not set; using the keyless public API.");
  client = new Coingecko({
    environment: "demo",
    demoAPIKey: key,
    // Keyless: tell the SDK the auth header is intentionally left out
    defaultHeaders: key ? undefined : { "x-cg-demo-api-key": null },
    maxRetries: 1,
    timeout: 15_000,
  });
  return client;
}

type RawMarket = Awaited<ReturnType<Coingecko["coins"]["markets"]["get"]>>[number];

function toCoin(m: RawMarket): Coin {
  const price = m.current_price ?? 0;
  return {
    id: m.id,
    symbol: m.symbol.toUpperCase(),
    name: m.name,
    category: CATEGORY_BY_ID[m.id] ?? "Other",
    rank: m.market_cap_rank ?? 0,
    price,
    change24h: m.price_change_percentage_24h ?? 0,
    marketCap: m.market_cap ?? 0,
    volume24h: m.total_volume ?? 0,
    low24h: m.low_24h ?? price,
    high24h: m.high_24h ?? price,
    circulatingSupply: m.circulating_supply ?? 0,
    ath: m.ath ?? price,
    // 168 hourly points → 28 is plenty for a 112px sparkline
    sparkline: thin(m.sparkline_in_7d?.price ?? [], 28),
    updatedAt: Date.parse(m.last_updated) || 0,
  };
}

/** Top coins by market cap, for the Markets page. */
export function getTopCoins(): Promise<Coin[]> {
  return cached("top", 60 * SECOND, async () => {
    const rows = await cg().coins.markets.get({
      vs_currency: "usd",
      order: "market_cap_desc",
      per_page: MARKETS_LIMIT,
      sparkline: true,
    });
    return rows.map(toCoin);
  }, mockTopCoins);
}

/** Specific coins by CoinGecko id, for coin pages and portfolio prices. */
export function getCoinsByIds(ids: string[]): Promise<Coin[]> {
  return cached(`ids:${ids.join(",")}`, 60 * SECOND, async () => {
    const rows = await cg().coins.markets.get({
      vs_currency: "usd",
      ids: ids.join(","),
      per_page: Math.min(ids.length, 250),
      sparkline: true,
    });
    return rows.map(toCoin);
  }, () => mockCoinsByIds(ids));
}

/** Price history for the chart, thinned to the range's point count. */
export function getPriceHistory(id: string, range: Range): Promise<PriceHistory> {
  // The 24h chart moves faster than the 7d / 30d ones
  const ttl = range === "24h" ? 5 * 60 * SECOND : 30 * 60 * SECOND;
  return cached(`history:${id}:${range}`, ttl, async () => {
    const r = RANGES[range];
    const res = await cg().coins.marketChart.get(id, { vs_currency: "usd", days: r.days });
    const points = res.prices
      .filter((p) => p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]))
      .map(([t, price]) => ({ t, price }));
    return { points: thin(points, r.points), fetchedAt: Date.now() };
  }, () => mockPriceHistory(id, range));
}

/**
 * USD → PKR. CoinGecko's exchange rates are quoted against BTC, so
 * PKR per USD = (PKR per BTC) ÷ (USD per BTC).
 */
export function getUsdPkr(): Promise<UsdPkr> {
  return cached("usd-pkr", 10 * 60 * SECOND, async () => {
    const { rates } = await cg().exchangeRates.get();
    const usd = rates.usd?.value;
    const pkr = rates.pkr?.value;
    if (!usd || !pkr) throw new Error("CoinGecko exchange rates are missing USD or PKR");
    return { rate: pkr / usd, fetchedAt: Date.now() };
  }, mockUsdPkr);
}

/** JSON with a short shared-cache window, so a CDN can absorb repeat requests too. */
export function dataResponse(data: unknown, maxAgeSeconds: number) {
  return Response.json(data, {
    headers: { "Cache-Control": `public, s-maxage=${maxAgeSeconds}, stale-while-revalidate=${maxAgeSeconds * 5}` },
  });
}

/* ---------------------------------------------------------------------------
   Errors → JSON responses for the route handlers
   ------------------------------------------------------------------------- */

export function errorResponse(e: unknown): Response {
  const status = e instanceof APIError ? e.status : undefined;

  if (status === 429) {
    const retryAfter = Number(e instanceof APIError ? e.headers?.get("retry-after") : NaN);
    const body: ApiErrorBody = {
      error: "rate_limited",
      message: "CoinGecko is rate-limiting requests.",
      retryAfter: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60,
    };
    return Response.json(body, { status: 429, headers: { "Retry-After": String(body.retryAfter) } });
  }
  if (status === 404) {
    const body: ApiErrorBody = { error: "not_found", message: "CoinGecko has no coin with that id." };
    return Response.json(body, { status: 404 });
  }

  console.error("[coingecko]", e);
  const body: ApiErrorBody = {
    error: "unavailable",
    message: "Couldn't reach CoinGecko. Try again in a moment.",
  };
  return Response.json(body, { status: 502 });
}

export function badRequest(message: string): Response {
  const body: ApiErrorBody = { error: "bad_request", message };
  return Response.json(body, { status: 400 });
}
