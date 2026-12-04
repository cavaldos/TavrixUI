/* Adapted from Affect UI (trend chart, clean style), MIT. See /catalog/AFFECTUI-LICENSE.txt. */
"use client";

import { useId, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./trend-chart.css";

export type TrendSeries = {
  label: string;
  values: (number | null)[];
  color?: string;
  previous?: boolean;
};

export type TrendChartProps = {
  labels?: string[];
  tooltipLabels?: string[];
  series?: TrendSeries[];
  variant?: "line" | "area" | "bar" | "sparkline";
  format?: (n: number) => string;
  axisFormat?: (n: number) => string;
  height?: number;
  axis?: boolean | "x";
  tooltip?: boolean;
  zero?: boolean;
  index?: number | null;
  onIndexChange?: (index: number | null) => void;
  defaultIndex?: number | null;
  label?: string;
  emptyText?: string;
  fill?: { opacity?: number; fade?: number };
  className?: string;
};

const PALETTE = [
  "var(--aui-blue, #0190fe)",
  "var(--aui-purple, #a651f0)",
  "var(--aui-teal, #13b3a0)",
  "var(--aui-amber, #e8b000)",
  "var(--aui-pink, #ee3e9e)",
  "var(--aui-green, #5fc88a)",
];

const isNumber = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
const reducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

function compact(n: number): string {
  const a = Math.abs(n);
  if (!isNumber(a)) return "–";
  if (a >= 16e11) return `${+(n / 16e11).toFixed(a >= 11.2e12 ? 0 : 1)}T`;
  if (a >= 1e9) return `${+(n / 1e9).toFixed(a >= 1e10 ? 0 : 1)}B`;
  if (a >= 1e6) return `${+(n / 1e6).toFixed(a >= 1e7 ? 0 : 1)}M`;
  if (a >= 1e3) return `${+(n / 1e3).toFixed(a >= 1e4 ? 0 : 1)}k`;
  if (n > 0 && n < 1) return `${+n.toPrecision(2)}`;
  return `${Math.round(n)}`;
}

function safeFormat(format: (n: number) => string, n: number): string {
  try {
    const out = format(n);
    return out == null || out === "" ? compact(n) : String(out);
  } catch {
    return compact(n);
  }
}

/** Smallest nice round number >= n */
function niceMax(n: number): number {
  if (!isNumber(n) || n <= 0) return 1;
  const half = n / 2;
  const scale = 10 ** Math.floor(Math.log10(half));
  return (([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s * scale >= half) ?? 10) * scale * 2);
}

/** Two nice ticks that fit [min, max] with 20% headroom */
function niceRange(min: number, max: number): [number, number] {
  const span = max - min || Math.abs(max) || 1;
  let lo = min - span * 0.2;
  let hi = max + span * 0.2;
  if (min >= 0 && lo < 0) lo = 0;
  const half = (hi - lo) / 2;
  const scale = 10 ** Math.floor(Math.log10(half));
  for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 15, 20]) {
    const nice = step * scale;
    const start = Math.floor(lo / nice) * nice;
    if (start + 2 * nice >= hi) return [start, start + 2 * nice];
  }
  return [lo, hi];
}

/** Morphs values between data keys with a rAF tween */
function useMorph(next: { zero: number; ys: (number | null)[][] }, key: string, duration = 640) {
  const ref = useRef<{ zero: number; ys: (number | null)[][] } | null>(null);
  const prevKey = useRef<string | null>(null);
  const raf = useRef(0);
  const [state, setState] = useState<{ key: string; t: number }>({ key, t: 1 });

  useEffect(() => {
    if (!prevKey.current || reducedMotion()) {
      setState({ key, t: 1 });
      return;
    }
    const t0 = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      setState({ key, t: easeOutQuart(t) });
      if (t < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [key, duration]);

  const prevKeyNow = prevKey.current;
  prevKey.current = key;
  const t = state.key === key ? state.t : +!prevKeyNow;
  const from = prevKeyNow ? ref.current : null;
  const out =
    t >= 1 || !from
      ? next
      : {
          zero: from.zero + (next.zero - from.zero) * t,
          ys: next.ys.map((ys, si) =>
            ys.map((v, i) => {
              if (v === null) return null;
              const fromYs = from.ys[si];
              const fromLen = fromYs && fromYs.length > 1 && ys.length > 1 ? Math.round((i / (ys.length - 1)) * (fromYs.length - 1)) : 0;
              const base = fromYs?.[fromLen] ?? from.zero;
              return base + (v - base) * t;
            }),
          ),
        };
  ref.current = out;
  return out;
}

export function TrendChart({
  labels = [],
  tooltipLabels,
  series = [],
  variant = "line",
  format = compact,
  axisFormat,
  height,
  axis,
  tooltip = true,
  zero = true,
  index,
  onIndexChange,
  defaultIndex,
  label = "Chart",
  emptyText = "No data yet",
  fill,
  className,
}: TrendChartProps) {
  const uid = useId().replace(/:/g, "");
  const spark = variant === "sparkline";
  const bar = variant === "bar";
  const yAxis = axis === undefined ? !spark : axis === true;
  const xAxis = axis === undefined ? !spark : axis === true || axis === "x";
  const yOnly = spark || (!xAxis && !yAxis);
  const count = labels.length;
  const fmt = (n: number) => safeFormat(format, n);
  const axisFmt = (n: number) => safeFormat(axisFormat ?? format, n);

  const grid = useMemo(
    () => series.map((s) => Array.from({ length: count }, (_, i) => (isNumber(s.values?.[i]) ? s.values[i] : null))),
    [series, count],
  );
  const colors = useMemo(() => {
    let i = 0;
    return series.map((s) => s.color || (s.previous ? "var(--ui-trc-soft)" : PALETTE[i++ % PALETTE.length]));
  }, [series]);

  const flat = grid.flat().filter(isNumber);
  const empty = flat.length === 0 || (!spark && flat.every((v) => v === 0));
  const max = Math.max(0, ...flat);
  const min = Math.min(0, ...flat);
  const both = max > 0 && min < 0 ? Math.max(niceMax(max), niceMax(-min)) : 0;
  const nice = niceRange(min, max);
  const top = !bar && !spark && flat.length > 0 && zero === false && nice ? nice[1] : both || (max > 0 || min === 0 ? niceMax(max) : 0);
  const bottom = nice && !bar && !spark && flat.length > 0 && zero === false ? nice[0] : both ? -both : min < 0 ? -niceMax(-min) : 0;

  const yPct = (v: number) =>
    spark ? (max === min ? 50 : 10 + ((max - v) / (max - min)) * 80) : ((top - v) / (top - bottom)) * 100;
  const xPct = (i: number) => (bar ? ((i + 0.5) / Math.max(1, count)) * 100 : count > 1 ? (i / (count - 1)) * 100 : 50);

  const morphKey = JSON.stringify([variant, count, grid, top, bottom]);
  const morph = useMorph(
    {
      ys: grid.map((ys) => ys.map((v) => (v === null ? null : Math.min(100, Math.max(0, yPct(v)))))),
      zero: spark ? 100 : Math.min(100, Math.max(0, yPct(0))),
    },
    morphKey,
  );

  const clampIndex = (i: unknown): number | null =>
    i == null || !isNumber(i) || count === 0 ? null : Math.min(count - 1, Math.max(0, Math.round(i)));
  const [hover, setHover] = useState<number | null>(null);
  const controlled = index !== undefined;
  const setIndex = (i: number | null) => {
    if (!controlled) setHover(i);
    if (i !== (controlled ? clampIndex(index) : hover)) onIndexChange?.(i);
  };
  const active = empty ? null : controlled ? clampIndex(index) : hover ?? clampIndex(defaultIndex ?? null);
  const [shown, setShown] = useState(active ?? 0);
  if (active !== null && active !== shown) setShown(active);
  const shownClamped = Math.min(shown, Math.max(0, count - 1));

  const indexFromPointer = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (e.clientX - rect.left) / (rect.width || 1)));
    return clampIndex(bar ? Math.min(count - 1, Math.floor(p * count)) : p * (count - 1));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (count === 0 || empty) return;
    const base = active ?? (e.key === "ArrowLeft" ? count : -1);
    if (e.key === "ArrowRight") setIndex(Math.min(count - 1, base + 1));
    else if (e.key === "ArrowLeft") setIndex(Math.max(0, base - 1));
    else if (e.key === "Home") setIndex(0);
    else if (e.key === "End") setIndex(count - 1);
    else if (e.key === "Escape") setIndex(null);
    else return;
    e.preventDefault();
  };

  // per-series path data (line, area fill, lone points)
  const paths = morph.ys.map((ys) => {
    const runs: [number, number][][] = [];
    ys.forEach((y, i) => {
      if (y !== null && (i === 0 || ys[i - 1] === null || !runs.length)) runs.push([]);
      if (y !== null) runs[runs.length - 1].push([xPct(i), y]);
    });
    return {
      line: runs.map((run) => run.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join("")).join(""),
      area: runs
        .filter((run) => run.length > 1)
        .map((run) => `${run.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join("")}L${run[run.length - 1][0].toFixed(2)},${morph.zero.toFixed(2)}L${run[0][0].toFixed(2)},${morph.zero.toFixed(2)}Z`)
        .join(""),
      lone: runs.filter((run) => run.length === 1).map((run) => run[0]),
    };
  });

  const step = 100 / Math.max(1, count);
  const barWidth = `min(${(step * (count > 24 ? 0.72 : count > 12 ? 0.62 : 0.5)) / Math.max(1, series.length)}%, 28px)`;

  // tooltip rows, previous last
  const rows = series
    .map((s, i) => ({ label: s.label, previous: !!s.previous, color: colors[i], key: i, value: grid[i][shownClamped] ?? null }))
    .sort((a, b) => Number(a.previous) - Number(b.previous) || (b.value ?? -Infinity) - (a.value ?? -Infinity));
  const firstRow = rows.find((r) => !r.previous && r.value !== null) ?? rows.find((r) => r.value !== null);
  const tagLeft = xPct(shownClamped) > 50;
  const open = active !== null || undefined;

  const rootRef = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const [nudge, setNudge] = useState(0);
  useLayoutEffect(() => {
    const root = rootRef.current;
    const plot = plotRef.current;
    const tag = tagRef.current;
    if (!root || !plot || !tag) return;
    const rootRect = root.getBoundingClientRect();
    const plotRect = plot.getBoundingClientRect();
    const width = tag.offsetWidth;
    const anchor = plotRect.left + (xPct(shownClamped) / 100) * plotRect.width;
    const gap = yOnly ? 8 : 14;
    const want = tagLeft ? anchor - gap - width : anchor + gap;
    const left = rootRect.left + (yOnly ? 0 : 4);
    const right = rootRect.right - (yOnly ? 0 : 4) - width;
    const next = Math.round(want < left ? left - want : want > right ? Math.max(left, right) - want : 0);
    if (next !== nudge) setNudge(next);
  });

  const axisTicks = [0, Math.round(count / 2 - 0.5), count - 1].filter((i, j, all) => i >= 0 && all.indexOf(i) === j);
  const labelFor = (tooltipLabels ?? labels)[shownClamped] ?? labels[shownClamped] ?? "";

  return (
    <div
      className={["ui-trc", className].filter(Boolean).join(" ")}
      data-variant={variant}
      data-axis={yAxis ? "both" : xAxis ? "x" : undefined}
      style={height ? ({ "--ui-trc-h": `${Math.max(16, height)}px` } as CSSProperties) : undefined}
      ref={rootRef}
    >
      {yAxis && (
        <div className="ui-trc__yaxis" aria-hidden="true">
          {!empty && (
            <>
              <span>{axisFmt(top)}</span>
              <span>{axisFmt((top + bottom) / 2)}</span>
              <span>{axisFmt(bottom)}</span>
            </>
          )}
        </div>
      )}
      <div
        className="ui-trc__plot"
        tabIndex={empty ? undefined : 0}
        role="group"
        aria-label={empty ? `${label} – ${emptyText}` : `${label} – use the arrow keys to read the values`}
        data-empty={empty || undefined}
        ref={plotRef}
        onPointerMove={(e) => setIndex(indexFromPointer(e))}
        onPointerDown={(e) => setIndex(indexFromPointer(e))}
        onPointerLeave={(e) => e.pointerType === "mouse" && setIndex(null)}
        onBlur={() => setIndex(null)}
        onKeyDown={onKey}
      >
        {!spark && (xAxis || yAxis) && (
          <>
            <span className="ui-trc__grid" style={{ top: "0%" }} />
            <span className="ui-trc__grid" style={{ top: "50%" }} />
            <span className="ui-trc__grid" style={{ top: "100%" }} />
          </>
        )}
        {!spark && min < 0 && top > 0 && <span className="ui-trc__grid" data-zero="" style={{ top: `${morph.zero}%` }} />}
        {empty && (
          <p className="ui-trc__empty" title={emptyText}>
            {emptyText}
          </p>
        )}
        {bar ? (
          <div className="ui-trc__bars" aria-hidden="true">
            {morph.ys.map((ys, si) =>
              ys.map((y, i) =>
                y === null ? null : (
                  <span
                    key={`${si}-${i}`}
                    className="ui-trc__bar"
                    data-previous={series[si].previous || undefined}
                    data-neg={y > morph.zero || undefined}
                    data-dim={(active !== null && active !== i) || undefined}
                    style={{
                      left: `calc(${(i + 0.5) * step}% + ${si - series.length / 2} * ${barWidth} + 1px)`,
                      width: `calc(${barWidth} - 2px)`,
                      top: `${Math.min(y, morph.zero)}%`,
                      height: `${Math.abs(morph.zero - y)}%`,
                      background: colors[si],
                      animationDelay: `${Math.min(i, 30) * 18}ms`,
                    }}
                  />
                ),
              ),
            )}
          </div>
        ) : (
          <svg className="ui-trc__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {(variant === "area" || spark) && (
              <defs>
                {series.map((s, i) => (
                  <linearGradient key={i} id={`${uid}-f${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={colors[i]} stopOpacity={fill?.opacity ?? (spark ? 0.16 : 0.2)} />
                    <stop offset={Math.min(1, Math.max(0.05, fill?.fade ?? 1))} stopColor={colors[i]} stopOpacity="0" />
                  </linearGradient>
                ))}
              </defs>
            )}
            {(variant === "area" || spark) &&
              series.map((s, i) =>
                s.previous ? null : <path key={`a${i}`} className="ui-trc__fill" d={paths[i].area} fill={`url(#${uid}-f${i})`} />,
              )}
            {series.map((s, i) => (
              <path key={i} className="ui-trc__line" data-previous={s.previous || undefined} d={paths[i].line} stroke={colors[i]} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        )}
        {!bar &&
          paths.flatMap((p, si) =>
            p.lone.map(([x, y]) => (
              <span
                key={`p${si}-${x}`}
                className="ui-trc__point"
                style={{ left: `${x}%`, top: `${y}%`, background: colors[si] }}
                aria-hidden="true"
              />
            )),
          )}
        {!bar && (
          <div className="ui-trc__marker" data-open={open} aria-hidden="true">
            {!spark && <span className="ui-trc__guide" style={{ left: `${xPct(shownClamped)}%` }} />}
            {series.map((s, i) =>
              morph.ys[i][shownClamped] == null ? null : (
                <span
                  key={i}
                  className="ui-trc__dot"
                  data-previous={s.previous || undefined}
                  style={{ left: `${xPct(shownClamped)}%`, top: `${morph.ys[i][shownClamped]}%`, background: colors[i] }}
                />
              ),
            )}
          </div>
        )}
        {tooltip ? (
          yOnly ? (
            <div
              className="ui-trc__tag"
              data-open={open}
              data-side={tagLeft ? "left" : "right"}
              ref={tagRef}
              style={{ left: `${xPct(shownClamped)}%`, top: `${firstRow && morph.ys[firstRow.key][shownClamped] != null ? morph.ys[firstRow.key][shownClamped] : 50}%`, "--ui-trc-nudge": `${nudge}px` } as CSSProperties}
              role="status"
              aria-live="polite"
            >
              {firstRow && firstRow.value !== null && <b>{fmt(firstRow.value)}</b>}
              <span dir="auto">{labelFor}</span>
            </div>
          ) : (
            <div
              className="ui-trc__tooltip"
              data-open={open}
              data-side={tagLeft ? "left" : "right"}
              ref={tagRef}
              style={{ left: `${xPct(shownClamped)}%`, "--ui-trc-nudge": `${nudge}px` } as CSSProperties}
              role="status"
              aria-live="polite"
            >
              <p className="ui-trc__date" dir="auto">
                {labelFor}
              </p>
              <ul>
                {rows.map((r) => (
                  <li key={r.key}>
                    <span className="ui-trc__swatch" data-previous={r.previous || undefined} style={{ "--ui-trc-c": r.color } as CSSProperties} />
                    <span className="ui-trc__label" dir="auto">
                      {r.label}
                    </span>
                    <span className="ui-trc__num">{r.value === null ? "—" : fmt(r.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        ) : null}
      </div>
      {xAxis && (
        <div className="ui-trc__xaxis" aria-hidden="true">
          {axisTicks.map((i) => (
            <span
              key={i}
              style={{ left: `${xPct(i)}%` }}
              data-edge={!bar && count > 1 ? (i === 0 ? "start" : i === count - 1 ? "end" : undefined) : undefined}
              data-mid={(i !== 0 && i !== count - 1) || undefined}
            >
              {labels[i]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export type { ReactNode };
