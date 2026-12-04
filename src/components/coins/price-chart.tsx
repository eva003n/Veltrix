"use client";

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { RANGES, type Coin, type PricePoint, type Range } from "@/lib/market";
import { clockTime, usePriceHistory } from "@/lib/queries";
import { formatChartTime, formatPct, trendClass } from "@/lib/format";
import { useMoney } from "@/lib/use-money";

const RANGE_KEYS = Object.keys(RANGES) as Range[];

const NO_POINTS: PricePoint[] = [];

/** Price history card (DESIGN.md §7.2): range control, summary, area chart, source line. */
export default function PriceChart({ coin }: { coin: Coin }) {
  const [range, setRange] = useState<Range>("7d");
  const [active, setActive] = useState<number | null>(null);
  const { money } = useMoney();
  const history = usePriceHistory(coin.id, range);
  const r = RANGES[range];

  function pick(key: Range) {
    setRange(key);
    setActive(null);
  }

  const data = history.data?.points ?? NO_POINTS;
  return (
    <section aria-labelledby="ch-h" className="card flex flex-col gap-4 p-4 sm:p-5">
      {data.length >= 2 ? (
        <Chart coin={coin} data={data} range={range} active={active} setActive={setActive} money={money} pick={pick} />
      ) : (
        <>
          <Heading range={range} pick={pick}>
            {history.error ? `Couldn’t load the ${r.label} chart` : `Loading ${r.name} of prices…`}
          </Heading>
          {history.error ? (
            <div
              role="alert"
              className="flex h-55 flex-col items-center justify-center gap-3 rounded-box border border-dashed border-line px-4 text-center sm:h-80"
            >
              <p className="m-0 text-muted">
                The {r.name} price history didn&apos;t load. {history.error.message}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className="btn" onClick={() => history.refetch()}>
                  Try again
                </button>
                {range !== "7d" && (
                  <button type="button" className="btn btn-ghost" onClick={() => pick("7d")}>
                    Show 7D instead
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div aria-busy="true" aria-label="Loading chart" className="h-55 animate-skeleton rounded-box bg-raised sm:h-80" />
          )}
        </>
      )}

      <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-3 text-caption text-muted">
        <span>
          CoinGecko market_chart · {data.length || r.points} points, {r.interval} interval
        </span>
        {history.data && <span>Updated {clockTime(history.data.fetchedAt)}</span>}
      </div>
    </section>
  );
}

/** Title + range control, shared by the chart and its loading/error states */
function Heading({ range, pick, children }: { range: Range; pick: (r: Range) => void; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="ch-h" className="m-0 text-[16px] sm:text-card-title">
          Price history
        </h2>
        <div className="mt-0.5 text-small text-muted">{children}</div>
      </div>
      <div className="seg max-sm:flex max-sm:w-full" role="group" aria-label="Chart range">
        {RANGE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className="seg-btn max-sm:flex-1"
            aria-pressed={range === key}
            onClick={() => pick(key)}
          >
            {RANGES[key].label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Chart({
  coin,
  data,
  range,
  active,
  setActive,
  money,
  pick,
}: {
  coin: Coin;
  data: PricePoint[];
  range: Range;
  active: number | null;
  setActive: (i: number | null) => void;
  money: (usd: number) => string;
  pick: (r: Range) => void;
}) {
  const r = RANGES[range];
  const prices = data.map((d) => d.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const first = data[0].price;
  const last = data[data.length - 1].price;
  const change = (last / first - 1) * 100;
  const color = change >= 0 ? "var(--gain)" : "var(--loss)";
  const pad = (high - low) * 0.12 || high * 0.001;
  const tickStyle = range === "24h" ? "time" : range === "7d" ? "day-time" : "day";
  const point = data[active ?? data.length - 1];

  return (
    <>
      <Heading range={range} pick={pick}>
        <span className={`num ${trendClass(change)}`}>{formatPct(change)}</span> over {r.name} · low{" "}
        <span className="num">{money(low)}</span> · high <span className="num">{money(high)}</span>
      </Heading>

      {/* Live readout: the point under the pointer, else the latest */}
      <div role="status" className="flex items-baseline justify-between gap-3 text-small">
        <span className="text-muted">
          {formatChartTime(point.t, range === "30d" ? "day-time" : tickStyle)} UTC
        </span>
        <span className="num text-body font-medium">{money(point.price)}</span>
      </div>

      <div
        className="h-55 touch-pan-y sm:h-80"
        role="img"
        aria-label={`${coin.name} price over ${r.name}: from ${money(first)} to ${money(last)}, ${formatPct(change)}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
            onMouseMove={(state) => {
              const i = state?.activeTooltipIndex;
              setActive(i == null ? null : Number(i));
            }}
            onMouseLeave={() => setActive(null)}
          >
            <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4" />
            <XAxis
              dataKey="t"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(t: number) => formatChartTime(t, tickStyle)}
              ticks={[0.1, 0.3, 0.5, 0.7, 0.9].map((f) => data[Math.round(f * (data.length - 1))].t)}
              interval={0}
              tick={{ fill: "var(--muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              orientation="right"
              domain={[low - pad, high + pad]}
              tickFormatter={(v: number) => money(v)}
              tick={{ fill: "var(--muted)", fontSize: 11, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={false}
              // Evenly spaced across the visible range
              ticks={[0, 1, 2, 3, 4].map((i) => low + ((high - low) * i) / 4)}
              width={84}
            />
            <Tooltip
              cursor={{ stroke: "var(--faint)", strokeWidth: 1 }}
              isAnimationActive={false}
              wrapperClassName="max-sm:hidden!"
              content={({ active: on, payload }) =>
                on && payload?.length ? (
                  <div className="rounded-icon bg-text px-2.5 py-2 text-caption whitespace-nowrap text-bg">
                    <div className="opacity-80">
                      {formatChartTime(payload[0].payload.t, range === "30d" ? "day-time" : tickStyle)} UTC
                    </div>
                    <div className="num text-body font-medium">{money(payload[0].payload.price)}</div>
                  </div>
                ) : null
              }
            />
            <Area
              type="linear"
              dataKey="price"
              stroke={color}
              strokeWidth={2}
              fill={color}
              fillOpacity={0.08}
              isAnimationActive={false}
              activeDot={{ r: 5, fill: "var(--surface)", stroke: color, strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
