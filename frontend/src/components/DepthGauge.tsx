import { SEVERITY_VIVID, bandPosition, type Severity } from "../lib/flood";

const SEGMENTS: { color: Severity; from: number; to: number; label: string }[] = [
  { color: "green", from: 0, to: 25, label: "<15" },
  { color: "amber", from: 25, to: 66.67, label: "15–40" },
  { color: "red", from: 66.67, to: 100, label: ">40" },
];

const FILL: Record<Severity, string> = SEVERITY_VIVID;

export function DepthGauge({ depth }: { depth: number | null }) {
  const position = bandPosition(depth);
  return (
    <div className="w-full">
      <div className="relative h-2 w-full overflow-hidden rounded-[1px] bg-surface-2">
        {SEGMENTS.map((segment) => (
          <span
            key={segment.color}
            className="absolute top-0 h-full"
            style={{
              left: `${segment.from}%`,
              width: `${segment.to - segment.from}%`,
              background: FILL[segment.color],
              opacity: 0.6,
            }}
          />
        ))}
        {position !== null && (
          <span
            className="absolute top-[-4px] h-[16px] w-[2.5px] rounded-[1px] bg-ink shadow-[0_0_0_2px_var(--color-surface)]"
            style={{ left: `calc(${position}% - 1px)` }}
            aria-hidden="true"
          />
        )}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
        <span>0</span>
        <span>15</span>
        <span>40</span>
        <span>60 cm</span>
      </div>
    </div>
  );
}
