import type { ReactNode } from "react";
import { Star } from "lucide-react";

/** Neutral circle with the ticker, in place of third-party logos */
export function CoinBadge({ symbol, size = "md" }: { symbol: string; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={`grid flex-none place-items-center rounded-full border border-line bg-raised font-semibold text-text ${
        size === "lg" ? "size-13 text-[13px]" : "size-8.5 text-[10px]"
      }`}
    >
      {/* Some live tickers are long (FIGR_HELOC); the circle fits four characters */}
      {symbol.length > 4 ? symbol.slice(0, 4) : symbol}
    </span>
  );
}

export type StatusKind = "live" | "warn" | "off" | "info";

const DOT: Record<StatusKind, string> = {
  live: "bg-gain",
  warn: "bg-warn",
  off: "bg-loss",
  info: "bg-info",
};

/** Dot + words; the dot is never the only signal */
export function StatusPill({ kind, children }: { kind: StatusKind; children: ReactNode }) {
  return (
    <span
      role="status"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-2.5 py-1.5 text-caption text-muted"
    >
      <span className={`inline-block size-2 rounded-full ${DOT[kind]}`} aria-hidden="true" />
      {children}
    </span>
  );
}

/** Watchlist star: outline when off, accent-ink fill when pinned */
export function StarButton({
  pinned,
  name,
  onToggle,
  children,
  className = "",
}: {
  pinned: boolean;
  name: string;
  onToggle: () => void;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pinned}
      aria-label={children ? undefined : `${pinned ? "Remove" : "Add"} ${name} ${pinned ? "from" : "to"} watchlist`}
      onClick={onToggle}
      className={`inline-flex items-center justify-center gap-2 rounded-icon transition-colors hover:text-text ${
        pinned ? "text-accent-ink" : "text-faint"
      } ${children ? "btn" : "size-11"} ${className}`}
    >
      <Star
        size={18}
        strokeWidth={1.8}
        aria-hidden="true"
        className={pinned ? "fill-current" : "fill-none"}
      />
      {children}
    </button>
  );
}

/** 7-day trend line. Mobile rows use the small size. */
export function Sparkline({
  values,
  label,
  trend,
  small = false,
}: {
  values: number[];
  label: string;
  trend: number;
  small?: boolean;
}) {
  const w = small ? 56 : 112;
  const h = small ? 24 : 32;
  // Not enough history yet: keep the space so rows don't shift
  if (values.length < 2) return <span aria-hidden="true" className="flex-none" style={{ width: w, height: h }} />;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const d = values
    .map((v, i) => {
      const x = 2 + i * (108 / (values.length - 1));
      const y = 29 - ((v - min) / span) * 26;
      return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const color = trend > 0.005 ? "stroke-gain" : trend < -0.005 ? "stroke-loss" : "stroke-muted";

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 112 32"
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      className="flex-none"
    >
      <path
        d={d}
        vectorEffect="non-scaling-stroke"
        className={`fill-none ${color}`}
        strokeWidth={small ? 1.5 : 1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Label/value row inside summary boxes and position cards */
export function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 text-small">
      <span className="text-muted">{label}</span>
      <span className="num text-right">{children}</span>
    </div>
  );
}

/** BUY / SELL badge */
export function SideBadge({ side }: { side: "buy" | "sell" }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-badge px-2 text-micro font-semibold tracking-badge ${
        side === "buy" ? "bg-buy-bg text-gain" : "bg-sell-bg text-loss"
      }`}
    >
      {side.toUpperCase()}
    </span>
  );
}

/** 80×6 weight bar, accent-ink fill */
export function WeightBar({ pct, className = "w-20" }: { pct: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-block h-1.5 overflow-hidden rounded-full bg-raised align-middle ${className}`}>
      <span className="block h-full bg-accent-ink" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </span>
  );
}

export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="m-0 text-[16px] sm:text-card-title">
      {children}
    </h2>
  );
}
