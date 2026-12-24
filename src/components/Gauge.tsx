import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";
import { defaultFormat } from "./chart";

type GaugeColor = "default" | "primary" | "success" | "warning" | "danger";

export type GaugeProps = {
  value: number;
  min?: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  /** Fill color. Default uses the text color. */
  color?: GaugeColor;
  /** Color by value: the last entry whose at is at or below value wins over color, e.g. [{ at: 80, color: "warning" }]. */
  thresholds?: { at: number; color: GaugeColor }[];
  /** Tick marks along the unfilled part instead of a solid track. A number sets how many. */
  ticks?: boolean | number;
  /** Small text after the value in the center, e.g. "%" or "GB". */
  unit?: ReactNode;
  /** Formats the value in the center and for screen readers. */
  formatter?: (value: number) => string;
  /** Replaces the value and unit in the center; null leaves it empty. */
  center?: ReactNode;
  /** Accessible name. */
  label?: string;
  className?: string;
};

// A 270° arc with the gap at the bottom, in a 100×100 box. pathLength 100 makes dash lengths percentages.
const R = 42;
const END = R * Math.SQRT1_2;
const ARC = `M ${50 - END} ${50 + END} A ${R} ${R} 0 1 1 ${50 + END} ${50 + END}`;
const TICK = 0.5;

/** A value on an open arc between min and max, with a knob at the end of the fill: storage, scores, quotas. */
export function Gauge({ value, min = 0, max = 100, size = "md", color = "default", thresholds, ticks = true, unit, formatter = defaultFormat, center, label = "Gauge", className }: GaugeProps) {
  const pct = max > min ? (Math.min(Math.max(value, min), max) - min) / (max - min) * 100 : 0;
  const tone = [...(thresholds ?? [])].sort((a, b) => a.at - b.at).filter((t) => value >= t.at).pop()?.color ?? color;
  const count = ticks === true ? 41 : ticks || 0;
  const step = count > 1 ? 100 / (count - 1) : 0;
  return (
    <div role="meter" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${formatter(value)}${typeof unit === "string" ? ` ${unit}` : ""}`}
      className={cx("gauge", size !== "md" && `gauge--${size}`, tone !== "default" && `gauge--${tone}`, className)}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {step ? (
          <path className="gauge__ticks" d={ARC} pathLength={100} strokeDasharray={`${TICK} ${step - TICK}`} strokeDashoffset={TICK / 2} />
        ) : (
          <path className="gauge__track" d={ARC} />
        )}
        <path className="gauge__fill" d={ARC} pathLength={100} strokeDasharray={`${pct} 100`} />
        {/* The knob turns around the center rather than moving in a line, so it follows the arc in step with the fill. */}
        <line className="gauge__knob" x1={50 - END} y1={50 + END} x2={50 - END} y2={50 + END + 0.01} style={{ "--gauge-turn": `${pct * 2.7}deg` } as CSSProperties} />
      </svg>
      {center !== null && (
        <div className="gauge__center" aria-hidden="true">
          {center ?? <span className="gauge__value">{formatter(value)}{unit && <span className="gauge__unit">{unit}</span>}</span>}
        </div>
      )}
    </div>
  );
}
