"use client";

import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";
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
  /** Starts full and empties, like time left: the fill runs counterclockwise and thresholds apply at or below their mark, e.g. [{ at: 30, color: "warning" }, { at: 10, color: "danger" }]. */
  inverted?: boolean;
  /** The percentage in the middle. Best from md up. */
  showValue?: boolean;
  /** Accessible name. */
  label?: string;
  /** Content in the middle instead of the value, e.g. an Icon. It scales with the size and takes the circle's color. */
  children?: ReactNode;
  className?: string;
};

/** Progress as a circle, sized like an Avatar: uploads in a list row, a score on a card. */
export function CircularProgress({ value, max = 100, size = "md", color = "default", thresholds, inverted, showValue, label, children, className }: CircularProgressProps) {
  const labels = useLabels();
  const indeterminate = value === undefined;
  const pct = indeterminate ? 25 : Math.round((Math.min(Math.max(value, 0), max) / max) * 100);
  // Filling: the highest mark reached. Inverted: the lowest mark the value has dropped to.
  const sorted = [...(thresholds ?? [])].sort((a, b) => a.at - b.at);
  const tone = indeterminate ? color : (inverted ? sorted.find((t) => pct <= t.at) : sorted.filter((t) => t.at <= pct).pop())?.color ?? color;
  return (
    <div
      role="progressbar"
      aria-label={label ?? labels.progress}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : 100}
      aria-valuenow={indeterminate ? undefined : pct}
      className={cx("circular-progress", `circular-progress--${size}`, indeterminate && "circular-progress--indeterminate", inverted && "circular-progress--inverted", className)}
      style={tone !== "default" ? ({ "--circular-progress-accent": `var(--color-${tone})` } as CSSProperties) : undefined}
    >
      {/* pathLength 100 makes the dash length the percentage. */}
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="circular-progress__track" cx="50" cy="50" />
        <circle className="circular-progress__fill" cx="50" cy="50" pathLength={100} strokeDasharray={`${pct} 100`} transform="rotate(-90 50 50)" />
      </svg>
      {children ? <span className="circular-progress__content">{children}</span> : showValue && !indeterminate && <span className="circular-progress__value">{pct}%</span>}
    </div>
  );
}
