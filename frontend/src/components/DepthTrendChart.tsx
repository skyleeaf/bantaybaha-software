import { useElementWidth } from "../hooks/useElementWidth";
import { areaPath, linePath, scale, type Point } from "../lib/chart";
import { formatClock, formatDepth } from "../lib/format";
import type { Reading } from "../lib/types";

interface Props {
  readings: Reading[];
  warmup: boolean;
}

export function DepthTrendChart({ readings, warmup }: Props) {
  const { ref, width } = useElementWidth<HTMLElement>(760);

  if (readings.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center rounded-[4px] border border-dashed border-line-strong bg-surface-2/40 text-[13px] text-muted">
        No minute readings yet.
      </div>
    );
  }

  const W = width;
  const H = width < 480 ? 220 : 240;
  const PAD = {
    top: 18,
    right: width < 480 ? 8 : 14,
    bottom: 28,
    left: width < 480 ? 34 : 42,
  };

  const values = readings.map((reading) => reading.filtered_depth_cm ?? 0);
  const maxValue = Math.max(60, ...values) + 8;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (index: number) =>
    scale(index, 0, Math.max(1, readings.length - 1), PAD.left, PAD.left + innerW);
  const y = (value: number) => scale(value, 0, maxValue, PAD.top + innerH, PAD.top);

  const points: Point[] = values.map((value, index) => ({ x: x(index), y: y(value) }));
  const baseline = PAD.top + innerH;
  const closing: Point[] = [
    { x: x(values.length - 1), y: baseline },
    { x: x(0), y: baseline },
  ];
  const fill = areaPath(points, closing);

  return (
    <figure ref={ref} className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`Filtered water depth over the last ${readings.length} scenario minutes. Latest ${formatDepth(values[values.length - 1])} centimetres.`}
      >
        <defs>
          <linearGradient id="depth-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-brand)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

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
        <text
          x={PAD.left - 8}
          y={PAD.top - 6}
          textAnchor="end"
          className="fill-[var(--color-muted)] font-mono text-[10px]"
        >
          cm
        </text>

        <path d={fill} fill="url(#depth-fill)" />
        <path
          d={linePath(points)}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth="2"
          strokeLinejoin="round"
          className="draw-line"
        />

        {[0, Math.floor(readings.length / 2), readings.length - 1].map((index) => (
          <text
            key={index}
            x={x(index)}
            y={H - 8}
            textAnchor={index === 0 ? "start" : index === readings.length - 1 ? "end" : "middle"}
            className="fill-[var(--color-muted)] font-mono text-[11px]"
          >
            {formatClock(readings[index].scenario_time)}
          </text>
        ))}
      </svg>
      {warmup && (
        <figcaption className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
          Warm-up · forecasts unavailable until 120 scenario minutes accumulate
        </figcaption>
      )}
    </figure>
  );
}
