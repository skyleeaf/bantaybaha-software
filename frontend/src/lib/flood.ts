/**
 * MMDA-aligned depth bands used for map colours and forecast medians.
 * Mirrors the backend classification exactly (SPECS.md §4.4).
 */

export type Severity = "green" | "amber" | "red" | "gray";

export type PassabilityStatus = "passable" | "caution" | "impassable" | "unavailable";

export interface Band {
  color: Severity;
  status: PassabilityStatus;
  label: string;
  short: string;
  range: string;
  detail: string;
}

export const BANDS: Band[] = [
  {
    color: "green",
    status: "passable",
    label: "Passable",
    short: "Passable",
    range: "< 15 cm",
    detail: "Passable to all vehicles",
  },
  {
    color: "amber",
    status: "caution",
    label: "Caution",
    short: "Caution",
    range: "15–40 cm",
    detail: "Not advisable for light vehicles",
  },
  {
    color: "red",
    status: "impassable",
    label: "Impassable",
    short: "Impassable",
    range: "> 40 cm",
    detail: "Not passable to light vehicles",
  },
  {
    color: "gray",
    status: "unavailable",
    label: "Unavailable",
    short: "Unavailable",
    range: "—",
    detail: "Warm-up period or missing telemetry",
  },
];

const BY_COLOR: Record<Severity, Band> = {
  green: BANDS[0],
  amber: BANDS[1],
  red: BANDS[2],
  gray: BANDS[3],
};

export function bandForDepth(depthCm: number | null | undefined): Band {
  if (depthCm === null || depthCm === undefined || Number.isNaN(depthCm)) {
    return BY_COLOR.gray;
  }
  if (depthCm < 15) return BY_COLOR.green;
  if (depthCm <= 40) return BY_COLOR.amber;
  return BY_COLOR.red;
}

/** Position of a depth on the 0–60 cm gauge, clamped to 0–100 %. */
export function bandPosition(depthCm: number | null | undefined): number | null {
  if (depthCm === null || depthCm === undefined || Number.isNaN(depthCm)) {
    return null;
  }
  return Math.max(0, Math.min(100, (depthCm / 60) * 100));
}

/** Darker text-safe tones for labels and numerals on paper. */
export const SEVERITY_VAR: Record<Severity, string> = {
  green: "var(--color-signal-green)",
  amber: "var(--color-signal-amber)",
  red: "var(--color-signal-red)",
  gray: "var(--color-signal-gray)",
};

/** Saturated cartographic tones for map strokes, dots and gauges. */
export const SEVERITY_VIVID: Record<Severity, string> = {
  green: "#00a36c",
  amber: "#d97a00",
  red: "#e0202b",
  gray: "#7c8783",
};
