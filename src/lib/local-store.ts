"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * A value saved in localStorage and shared by every component that reads it,
 * across tabs too. The server (and the first client render) sees `fallback`;
 * the saved value is applied right after hydration, so there's no mismatch.
 */
export function createLocalStore<T>(key: string, parse: (raw: unknown) => T, fallback: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedValue: T = fallback;

  function read(): T {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return fallback;
    }
    // Same string → same object, so useSyncExternalStore doesn't loop
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    try {
      cachedValue = raw == null ? fallback : parse(JSON.parse(raw));
    } catch {
      cachedValue = fallback;
    }
    return cachedValue;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function write(next: T) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage unavailable (private mode): keep it in memory for this page
      cachedRaw = JSON.stringify(next);
      cachedValue = next;
    }
    listeners.forEach((l) => l());
  }

  function useValue() {
    const value = useSyncExternalStore(subscribe, read, () => fallback);
    const set = useCallback((next: T | ((prev: T) => T)) => {
      write(typeof next === "function" ? (next as (prev: T) => T)(read()) : next);
    }, []);
    return [value, set] as const;
  }

  return { useValue, read, write };
}
