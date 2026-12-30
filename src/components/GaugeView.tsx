"use client";

import { cx } from "./cx";
import type { GaugeProps } from "./Gauge";
import { useLabels, useNumberFormat } from "./Locale";

// A 270° arc with the gap at the bottom, in a 100×100 box. pathLength 100 makes dash lengths percentages.
const R = 42;
const END = R * Math.SQRT1_2;
const ARC = `M ${50 - END} ${50 + END} A ${R} ${R} 0 1 1 ${50 + END} ${50 + END}`;
const TICK = 0.5;

/** What Gauge draws. text is the formatted value; without it the number shows in the provider's locale. */
export function GaugeView({ value, min = 0, max = 100, size = "md", color = "default", thresholds, ticks = true, unit, text: ownText, center, label, className }: Omit<GaugeProps, "formatter"> & { text?: string }) {
  const t = useLabels();
  const number = useNumberFormat();
  const text = ownText ?? number(value);
  const pct = max > min ? (Math.min(Math.max(value, min), max) - min) / (max - min) * 100 : 0;
  const tone = [...(thresholds ?? [])].sort((a, b) => a.at - b.at).filter((limit) => value >= limit.at).pop()?.color ?? color;
  const count = ticks === true ? 41 : ticks || 0;
  const step = count > 1 ? 100 / (count - 1) : 0;
  return (
    <div role="meter" aria-label={label ?? t.gauge} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${text}${typeof unit === "string" ? ` ${unit}` : ""}`}
      className={cx("gauge", size !== "md" && `gauge--${size}`, tone !== "default" && `gauge--${tone}`, className)}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {step ? (
          <path className="gauge__ticks" d={ARC} pathLength={100} strokeDasharray={`${TICK} ${step - TICK}`} strokeDashoffset={TICK / 2} />
        ) : (
          <path className="gauge__track" d={ARC} />
        )}
        <path className="gauge__fill" d={ARC} pathLength={100} strokeDasharray={`${pct} 100`} />
      </svg>
      {center !== null && (
        <div className="gauge__center" aria-hidden="true">
          {center ?? <span className="gauge__value">{text}{unit && <span className="gauge__unit">{unit}</span>}</span>}
        </div>
      )}
    </div>
  );
}
