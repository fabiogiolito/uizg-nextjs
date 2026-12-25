import type { CSSProperties } from "react";
import { cx } from "./cx";
import type { ProgressThreshold } from "./Progress";

type Color = ProgressThreshold["color"];

export type CircularProgressProps = {
  /** Done amount out of max. Leave it out for an indeterminate spinning arc. */
  value?: number;
  max?: number;
  /** Same sizes as Avatar. */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  /** Accent color. Default uses the text color. */
  color?: Color;
  /** The circle takes the color of the last mark reached, e.g. [{ at: 70, color: "warning" }, { at: 90, color: "danger" }]. */
  thresholds?: Pick<ProgressThreshold, "at" | "color">[];
  /** The percentage in the middle. Best from md up. */
  showValue?: boolean;
  /** Accessible name. */
  label?: string;
  className?: string;
};

/** Progress as a circle, sized like an Avatar: uploads in a list row, a score on a card. */
export function CircularProgress({ value, max = 100, size = "md", color = "default", thresholds, showValue, label = "Progress", className }: CircularProgressProps) {
  const indeterminate = value === undefined;
  const pct = indeterminate ? 25 : Math.round((Math.min(Math.max(value, 0), max) / max) * 100);
  const tone = indeterminate ? color : [...(thresholds ?? [])].sort((a, b) => a.at - b.at).filter((t) => t.at <= pct).pop()?.color ?? color;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : 100}
      aria-valuenow={indeterminate ? undefined : pct}
      className={cx("circular-progress", `circular-progress--${size}`, indeterminate && "circular-progress--indeterminate", className)}
      style={tone !== "default" ? ({ "--circular-progress-accent": `var(--color-${tone})` } as CSSProperties) : undefined}
    >
      {/* pathLength 100 makes the dash length the percentage. */}
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="circular-progress__track" cx="50" cy="50" />
        <circle className="circular-progress__fill" cx="50" cy="50" pathLength={100} strokeDasharray={`${pct} 100`} transform="rotate(-90 50 50)" />
      </svg>
      {showValue && !indeterminate && <span className="circular-progress__value">{pct}%</span>}
    </div>
  );
}
