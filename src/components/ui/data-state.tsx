"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { ApiError, clockTime } from "@/lib/queries";
import { useOnline } from "@/lib/online";
import { StatusPill } from "./bits";

/**
 * Live-data states (DESIGN.md §7.4): the status pill, the warn banner when a
 * refresh fails but older prices are still on screen, and the error card when
 * there is nothing to show yet.
 */

function retryWords(error: Error) {
  if (error instanceof ApiError && error.rateLimited) {
    const s = error.body?.retryAfter ?? 60;
    return `Retrying in about ${s < 90 ? `${s} seconds` : `${Math.round(s / 60)} minutes`}.`;
  }
  return "Retrying automatically.";
}

/** "Live · updated 14:02", or a warning when the last refresh failed. */
export function LiveStatus({ updatedAt, error }: { updatedAt: number; error: Error | null }) {
  const online = useOnline();
  if (!updatedAt) {
    return <StatusPill kind={online ? "info" : "warn"}>{online ? "Connecting to CoinGecko…" : "Offline"}</StatusPill>;
  }
  if (error || !online) return <StatusPill kind="warn">Paused · prices from {clockTime(updatedAt)}</StatusPill>;
  return <StatusPill kind="live">Live · updated {clockTime(updatedAt)}</StatusPill>;
}

/** Shown above content that is still visible but couldn't be refreshed. */
export function StaleBanner({
  error,
  updatedAt,
  onRetry,
}: {
  error: Error | null;
  updatedAt: number;
  onRetry: () => void;
}) {
  if (!error || !updatedAt) return null;
  const limited = error instanceof ApiError && error.rateLimited;

  return (
    <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-box border border-line bg-warn-bg px-4 py-3 text-small">
      <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" className="flex-none text-warn" />
      <span className="min-w-0 flex-[1_1_260px]">
        <strong className="font-semibold">Live prices paused.</strong>{" "}
        {limited ? "CoinGecko is rate-limiting requests." : "Couldn’t reach CoinGecko."} Showing prices from{" "}
        <span className="num">{clockTime(updatedAt)}</span>. {retryWords(error)}
      </span>
      <button type="button" className="btn h-8.5" onClick={onRetry}>
        <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
        Retry now
      </button>
    </div>
  );
}

/** Nothing cached to show: explain and offer a retry. */
export function LoadError({
  error,
  onRetry,
  title = "Couldn’t load live prices",
}: {
  error: Error;
  onRetry: () => void;
  title?: string;
}) {
  const limited = error instanceof ApiError && error.rateLimited;
  return (
    <div role="alert" className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <AlertTriangle size={22} strokeWidth={2} aria-hidden="true" className="text-warn" />
      <h2 className="m-0 text-heading">{title}</h2>
      <p className="m-0 max-w-110 text-muted">
        {limited
          ? `CoinGecko is rate-limiting requests. ${retryWords(error)}`
          : error.message || "CoinGecko didn’t respond. Check your connection and try again."}
      </p>
      <button type="button" className="btn" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
