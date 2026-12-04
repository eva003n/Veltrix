"use client";

import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider, type QueryKey } from "@tanstack/react-query";
import { shouldRetry } from "@/lib/queries";
import { LIVE_DATA } from "@/lib/market";

let browserClient: QueryClient | undefined;

function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry },
    },
  });
}

/* ---------------------------------------------------------------------------
   Last good market data, kept in localStorage so a reload while offline or
   rate-limited still shows prices (with the "paused" banner) instead of an
   empty page. Restored data keeps its original timestamp, so it is stale at
   once and refetched whenever the network allows.
   ------------------------------------------------------------------------- */

// Separate keys so mock data from `next dev` never shows up as live data
const PERSIST_KEY = `veltrix-query-cache:${LIVE_DATA ? "live" : "mock"}`;
const PERSIST_MAX_AGE = 24 * 60 * 60 * 1000;
const PERSIST_MAX_QUERIES = 40;

interface SavedQuery {
  key: QueryKey;
  data: unknown;
  at: number;
}

function restoreCache(client: QueryClient) {
  try {
    const raw = localStorage.getItem(PERSIST_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as SavedQuery[];
    if (!Array.isArray(saved)) return;
    for (const q of saved) {
      if (Array.isArray(q?.key) && q.data !== undefined && Date.now() - q.at < PERSIST_MAX_AGE) {
        client.setQueryData(q.key, q.data, { updatedAt: q.at });
      }
    }
  } catch {
    // Corrupt or unavailable storage: start with an empty cache
  }
}

function persistCache(client: QueryClient) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  client.getQueryCache().subscribe((event) => {
    if (event.type !== "updated" || event.action.type !== "success") return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const saved: SavedQuery[] = client
        .getQueryCache()
        .getAll()
        .filter((q) => q.state.status === "success" && q.state.data !== undefined)
        .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt)
        .slice(0, PERSIST_MAX_QUERIES)
        .map((q) => ({ key: q.queryKey, data: q.state.data, at: q.state.dataUpdatedAt }));
      try {
        localStorage.setItem(PERSIST_KEY, JSON.stringify(saved));
      } catch {
        // Storage full or unavailable: keep the in-memory cache only
      }
    }, 1000);
  });
}

/** One query client per server render, one shared client in the browser. */
function getQueryClient() {
  if (typeof window === "undefined") return makeClient();

  if (!browserClient) {
    browserClient = makeClient();
    // Hooks in lib/queries.ts hide this data until hydration ends, so the HTML still matches
    restoreCache(browserClient);
    persistCache(browserClient);
  }
  return browserClient;
}

export default function Providers({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>;
}
