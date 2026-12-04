"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  keepPreviousData,
  queryOptions,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { LIVE_DATA, type ApiErrorBody, type Coin, type PriceHistory, type Range, type UsdPkr } from "./market";

/**
 * TanStack Query hooks for live data. Each one reads a Next route handler
 * (/api/...), which calls CoinGecko on the server with a shared cache.
 * Keys and options live here so every caller shares one cache entry.
 */

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody | null,
  ) {
    super(body?.message ?? `Request failed (${status})`);
  }
  get rateLimited() {
    return this.status === 429;
  }
  get notFound() {
    return this.status === 404;
  }
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, body);
  }
  return res.json() as Promise<T>;
}

/** Retry network blips and 5xx, but not 4xx (a retry won't help, or makes a rate limit worse). */
export function shouldRetry(failureCount: number, error: Error) {
  if (error instanceof ApiError && error.status < 500) return false;
  return failureCount < 2;
}

/** Wait the server's Retry-After before trying a rate-limited query again. */
function refetchAfterError(error: Error | null, normal: number) {
  if (error instanceof ApiError && error.rateLimited) return (error.body?.retryAfter ?? 60) * 1000;
  return normal;
}

const MINUTE = 60_000;

/** With live data off (dev default), fetch each query once and never poll. */
const frozen = LIVE_DATA
  ? {}
  : ({ staleTime: Infinity, refetchInterval: false, refetchOnWindowFocus: false } as const);

/* ---------------------------------------------------------------------------
   Query definitions
   ------------------------------------------------------------------------- */

export const marketQueries = {
  top: () =>
    queryOptions({
      queryKey: ["markets", "top"] as const,
      queryFn: ({ signal }) => getJson<Coin[]>("/api/markets", signal),
      staleTime: 30_000,
      refetchInterval: (q) => refetchAfterError(q.state.error, MINUTE),
      ...frozen,
    }),

  byIds: (ids: string[]) => {
    const key = [...new Set(ids)].sort();
    return queryOptions({
      queryKey: ["markets", "ids", key.join(",")] as const,
      queryFn: ({ signal }) => getJson<Coin[]>(`/api/markets?ids=${key.join(",")}`, signal),
      enabled: key.length > 0,
      staleTime: 30_000,
      refetchInterval: (q) => refetchAfterError(q.state.error, MINUTE),
      placeholderData: keepPreviousData,
      ...frozen,
    });
  },

  history: (id: string, range: Range) =>
    queryOptions({
      queryKey: ["history", id, range] as const,
      queryFn: ({ signal }) => getJson<PriceHistory>(`/api/coins/${id}/chart?range=${range}`, signal),
      staleTime: range === "24h" ? 5 * MINUTE : 30 * MINUTE,
      refetchInterval: range === "24h" ? 5 * MINUTE : false,
      ...frozen,
    }),

  usdPkr: () =>
    queryOptions({
      queryKey: ["usd-pkr"] as const,
      queryFn: ({ signal }) => getJson<UsdPkr>("/api/rate", signal),
      staleTime: 10 * MINUTE,
      refetchInterval: (q) => refetchAfterError(q.state.error, 10 * MINUTE),
      ...frozen,
    }),
};

/* ---------------------------------------------------------------------------
   Hydration safety
   ------------------------------------------------------------------------- */

const subscribeNever = () => () => {};

/** False on the server and during hydration, true once hydrated (and on client-side mounts). */
export function useHydrated() {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}

/**
 * The server always renders with an empty query cache. In the browser, a query
 * started by a component that hydrated earlier (e.g. the header's USD/PKR rate)
 * can resolve before a Suspense boundary further down hydrates, so that
 * boundary would render data the server HTML doesn't have. Until hydration is
 * done, report the same "pending, no data" state the server rendered.
 */
function useHydrationSafe<R extends UseQueryResult<unknown, Error>>(result: R): R {
  const hydrated = useHydrated();
  if (hydrated) return result;
  return {
    ...result,
    data: undefined,
    error: null,
    dataUpdatedAt: 0,
    status: "pending",
    isPending: true,
    isSuccess: false,
    isError: false,
    isFetched: false,
  } as R;
}

/* ---------------------------------------------------------------------------
   Hooks
   ------------------------------------------------------------------------- */

/** Top coins for the Markets page, refreshed every minute. */
export function useTopCoins() {
  return useHydrationSafe(useQuery(marketQueries.top()));
}

/** One coin. Starts from the Markets list when that's cached, so the page opens instantly. */
export function useCoin(id: string) {
  const client = useQueryClient();
  const query = useQuery({
    ...marketQueries.byIds([id]),
    placeholderData: undefined,
    initialData: () => {
      const top = client.getQueryData(marketQueries.top().queryKey);
      const hit = top?.find((c) => c.id === id);
      return hit ? [hit] : undefined;
    },
    initialDataUpdatedAt: () => client.getQueryState(marketQueries.top().queryKey)?.dataUpdatedAt,
    select: (rows) => rows.find((c) => c.id === id) ?? null,
  });
  return useHydrationSafe(query);
}

/**
 * Live coins for a set of ids (portfolio holdings), merged with the top list
 * so coins on the Markets page don't need a second request.
 */
export function useCoinMap(ids: string[]) {
  const top = useTopCoins();
  const missing = ids.filter((id) => !top.data?.some((c) => c.id === id));
  // Wait for the top list first; only fetch what it doesn't cover
  const extra = useHydrationSafe(
    useQuery({ ...marketQueries.byIds(missing), enabled: top.isFetched && missing.length > 0 }),
  );

  const map = useMemo(() => {
    const m = new Map<string, Coin>();
    for (const c of extra.data ?? []) m.set(c.id, c);
    for (const c of top.data ?? []) m.set(c.id, c);
    return m;
  }, [top.data, extra.data]);

  const isPending = ids.some((id) => !map.has(id)) && (top.isPending || extra.isLoading);
  return { map, top, isPending, error: top.error ?? extra.error };
}

export function usePriceHistory(id: string, range: Range) {
  return useHydrationSafe(useQuery(marketQueries.history(id, range)));
}

/** PKR per USD, refreshed every 10 minutes. */
export function useUsdPkr() {
  return useHydrationSafe(useQuery(marketQueries.usdPkr()));
}

/** "14:02" in the visitor's time zone */
export function clockTime(ms: number) {
  return new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
