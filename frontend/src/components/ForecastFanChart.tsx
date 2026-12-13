import { useElementWidth } from "../hooks/useElementWidth";
import { areaPath, linePath, scale, type Point } from "../lib/chart";
import { formatClock, formatDepth } from "../lib/format";
import type { ForecastsResponse } from "../lib/types";

export function ForecastFanChart({ forecasts }: { forecasts: ForecastsResponse }) {
  const { ref, width } = useElementWidth<HTMLElement>(760);

  if (!forecasts.available || forecasts.horizons.length === 0) {
    const reason =
      forecasts.reason === "warmup"
        ? `Warm-up period — ${forecasts.warmup_remaining_minutes ?? 0} scenario minutes until a full two-hour lookback exists.`
        : forecasts.reason === "no_run"
          ? "No replay run is active, so there is no forecast to show."
          : "No forecast has been issued for this run yet.";
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed border-line-strong bg-surface-2/40 px-6 text-center">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
          Unavailable
        </span>
        <p className="max-w-md text-[13.5px] text-ink-soft">{reason}</p>
      </div>
    );
  }

  const W = width;
  const H = width < 480 ? 270 : 280;
  const PAD = {
    top: 22,
    right: width < 480 ? 10 : 16,
    bottom: 32,
    left: width < 480 ? 36 : 44,
  };

  const horizons = forecasts.horizons;
  const gru = horizons.map((h) => h.models.quantile_gru);
  const persistence = horizons.map((h) => h.models.persistence?.q50 ?? null);
  const linear = horizons.map((h) => h.models.linear_trend?.q50 ?? null);

  const available = [
    ...gru.flatMap((q) => (q ? [q.q10 ?? 0, q.q50 ?? 0, q.q90 ?? 0] : [])),
    ...persistence.filter((v): v is number => v !== null),
    ...linear.filter((v): v is number => v !== null),
  ];
  const maxValue = Math.max(60, ...available) + 8;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (index: number) => scale(index, 0, horizons.length - 1, PAD.left, PAD.left + innerW);
  const y = (value: number) => scale(value, 0, maxValue, PAD.top + innerH, PAD.top);

  const gruIndexed = gru
    .map((quantiles, index) => ({ quantiles, index }))
    .filter((entry): entry is { quantiles: NonNullable<typeof entry.quantiles>; index: number } => entry.quantiles !== null);
  const hasGru = gruIndexed.length > 0;

  const upper: Point[] = gruIndexed.map(({ quantiles, index }) => ({
    x: x(index),
    y: y(quantiles.q90 ?? 0),
  }));
  const lower: Point[] = gruIndexed.map(({ quantiles, index }) => ({
    x: x(index),
    y: y(quantiles.q10 ?? 0),
  }));
  const median: Point[] = gruIndexed.map(({ quantiles, index }) => ({
    x: x(index),
    y: y(quantiles.q50 ?? 0),
  }));
  const persistencePoints: Point[] = persistence
    .map((value, index) => (value === null ? null : { x: x(index), y: y(value), index }))
    .filter((point): point is Point & { index: number } => point !== null);
  const linearPoints: Point[] = linear
    .map((value, index) => (value === null ? null : { x: x(index), y: y(value), index }))
    .filter((point): point is Point & { index: number } => point !== null);

  return (
    <figure ref={ref} className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="15 to 60 minute quantile fan chart with persistence and linear trend baselines."
      >
        {[0, 15, 40].map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke={tick === 0 ? "var(--color-line-strong)" : "var(--color-line)"}
              strokeDasharray={tick === 0 ? undefined : "3 4"}
            />
            <text
              x={PAD.left - 8}
              y={y(tick) + 3.5}
              textAnchor="end"
              className="fill-[var(--color-muted)] font-mono text-[11px]"
            >
              {tick}
            </text>
          </g>
        ))}

        {hasGru && <path d={areaPath(upper, lower)} fill="var(--color-brand-tint)" opacity="0.75" />}
        {hasGru && (
          <path
            d={linePath(median)}
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            className="draw-line"
          />
        )}
        {persistencePoints.length > 1 && (
          <path
            d={linePath(persistencePoints)}
            fill="none"
            stroke="var(--color-signal-amber)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
        )}
        {linearPoints.length > 1 && (
          <path
            d={linePath(linearPoints)}
            fill="none"
            stroke="var(--color-ink-soft)"
            strokeWidth="1.3"
            strokeDasharray="1.5 4"
          />
        )}

        {horizons.map((horizon, index) => (
          <g key={horizon.horizon_min}>
            <text
              x={x(index)}
              y={H - 12}
              textAnchor="middle"
              className="fill-[var(--color-ink-soft)] font-mono text-[11px]"
            >
              +{horizon.horizon_min} min
            </text>
            {hasGru && gru[index] && (
              <text
                x={x(index)}
                y={y(gru[index]!.q50 ?? 0) - 10}
                textAnchor="middle"
                className="fill-[var(--color-brand)] font-mono text-[11px] font-medium"
              >
                {formatDepth(gru[index]!.q50)}
              </text>
            )}
          </g>
        ))}
      </svg>

      <figcaption className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 text-[11px] text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-5 bg-brand" aria-hidden="true" />
          Quantile-GRU median
        </span>
        {hasGru && (
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-5 bg-brand-tint" aria-hidden="true" />
            10th–90th percentile
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-5 border-t-2 border-dashed border-signal-amber" aria-hidden="true" />
          Persistence
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-5 border-t-2 border-dotted border-ink-soft" aria-hidden="true" />
          Linear trend
        </span>
        <span className="ml-auto font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
          Issued {formatClock(forecasts.issue_time)}
        </span>
      </figcaption>
      {!hasGru && (
        <p className="mt-2 rounded-[3px] border border-line bg-surface-2/60 px-3 py-2 text-[12px] text-ink-soft">
          Quantile-GRU output is not loaded — only the two transparent baselines are
          shown. No synthetic interval has been substituted.
        </p>
      )}
    </figure>
  );
}
