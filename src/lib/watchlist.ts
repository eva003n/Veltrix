"use client";

import { createLocalStore } from "./local-store";

const EMPTY: string[] = [];

/** Pinned coin ids, saved in this browser. Markets also mirrors them into the URL. */
const watchlistStore = createLocalStore<string[]>(
  "veltrix-watchlist",
  (raw) => (Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : EMPTY),
  EMPTY,
);

export const useWatchlist = watchlistStore.useValue;

export function toggleId(list: string[], id: string) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}
