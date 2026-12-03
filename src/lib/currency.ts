"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Currency = "USD" | "PKR";

const STORAGE_KEY = "veltrix-currency";
const DEFAULT_CURRENCY: Currency = "USD";
const listeners = new Set<() => void>();

function read(): Currency {
  try {
    return localStorage.getItem(STORAGE_KEY) === "PKR" ? "PKR" : "USD";
  } catch {
    return DEFAULT_CURRENCY;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep other open tabs in step
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * The display currency, shared by every component that calls this hook and
 * saved in localStorage. The server always renders USD; the stored choice is
 * applied right after hydration.
 */
export function useCurrency() {
  const currency = useSyncExternalStore(subscribe, read, () => DEFAULT_CURRENCY);

  const setCurrency = useCallback((next: Currency) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage unavailable (private mode): the choice lasts for this page only
    }
    listeners.forEach((l) => l());
  }, []);

  return [currency, setCurrency] as const;
}
