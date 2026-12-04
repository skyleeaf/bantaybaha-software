import { SEVERITY_VAR, SEVERITY_VIVID } from "../lib/flood";
import type { Severity } from "../lib/types";

interface Props {
  color: Severity;
  label: string;
  size?: "sm" | "md";
  solid?: boolean;
}

function softTint(colour: string): string {
  return `color-mix(in srgb, ${colour} 12%, var(--color-surface))`;
}

export function PassabilityBadge({ color, label, size = "md", solid = false }: Props) {
  const vivid = SEVERITY_VIVID[color];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-[3px] border font-medium ${
        size === "sm" ? "px-2 py-[3px] text-[11px]" : "px-2.5 py-1 text-[12.5px]"
      }`}
      style={{
        borderColor: `color-mix(in srgb, ${vivid} 58%, transparent)`,
        background: solid ? vivid : softTint(vivid),
        color: solid ? "#fbfaf6" : SEVERITY_VAR[color],
      }}
      data-severity={color}
    >
      <span
        aria-hidden="true"
        className={`rounded-full ${size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2"}`}
        style={{ background: solid ? "#fbfaf6" : vivid }}
      />
      {label}
    </span>
  );
}
