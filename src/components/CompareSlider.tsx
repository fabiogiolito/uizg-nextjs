"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "./Icon";
import { cx } from "./cx";
import { useLabels } from "./Locale";

export type CompareSliderProps = {
  /** Shown on the left of the divider, usually an image. */
  before: ReactNode;
  /** Shown on the right of the divider. Sets the component's size, so give both the same proportions. */
  after: ReactNode;
  /** Chip at the top left, clipped with the before side. */
  beforeLabel?: ReactNode;
  /** Chip at the top right, clipped with the after side. */
  afterLabel?: ReactNode;
  /** Controlled divider position, 0 to 100 from the left. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  "aria-label"?: string;
  className?: string;
};

/** Two versions of the same thing, one over the other, with a divider to drag between them. A native range input does the dragging and keys. */
export function CompareSlider({ before, after, beforeLabel, afterLabel, value, defaultValue = 50, onValueChange, "aria-label": label, className }: CompareSliderProps) {
  const t = useLabels();
  const [own, setOwn] = useState(defaultValue);
  const v = value ?? own;
  return (
    <div className={cx("compare-slider", className)} style={{ "--compare-position": `${v}%` } as CSSProperties}>
      <div className="compare-slider__after">
        {after}
        {afterLabel && <span className="compare-slider__label compare-slider__label--after">{afterLabel}</span>}
      </div>
      <div className="compare-slider__before">
        {before}
        {beforeLabel && <span className="compare-slider__label compare-slider__label--before">{beforeLabel}</span>}
      </div>
      <div className="compare-slider__divider" aria-hidden="true">
        <span className="compare-slider__knob"><Icon name="chevronsLeftRight" /></span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={v}
        aria-label={label ?? t.comparisonPosition}
        aria-valuetext={`${v}%`}
        className="compare-slider__input"
        onChange={(e) => { const n = Number(e.target.value); setOwn(n); onValueChange?.(n); }}
      />
    </div>
  );
}
