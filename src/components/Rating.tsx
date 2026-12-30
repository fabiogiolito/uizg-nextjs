"use client";

import { useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Icon, type IconType } from "./Icon";
import { useFieldControl } from "./Input";
import { useLabels } from "./Locale";

export type RatingProps = {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Number of icons. */
  max?: number;
  /** Pick in halves: 0.5, 1, 1.5... */
  half?: boolean;
  /** Display only: not focusable, read as "4.5 out of 5". Partial values (4.3) fill partially. */
  readOnly?: boolean;
  icon?: IconType;
  size?: "sm" | "md" | "lg";
  /** Text after the icons, e.g. "4.5 (128 reviews)". */
  label?: ReactNode;
  disabled?: boolean;
  /** Accessible name when there is no Field label. */
  "aria-label"?: string;
  className?: string;
};

/**
 * Stars (or any icon) from 0 to max. A slider underneath: arrows change it by one step (a half with
 * `half`), Home and End go to 0 and max. Hovering previews the value under the pointer; a click picks it,
 * and clicking the current value clears it.
 */
export function Rating({ value: valueProp, defaultValue = 0, onChange, max = 5, half, readOnly, icon = "star", size = "md", label, disabled, "aria-label": ariaLabel, className }: RatingProps) {
  const t = useLabels();
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const [hover, setHover] = useState<number | null>(null);
  const field = useFieldControl();
  const step = half ? 0.5 : 1;
  const interactive = !readOnly && !disabled;
  const shown = hover ?? value;
  const text = t.ratingValue(value, max);

  const set = (v: number) => {
    const next = Math.min(max, Math.max(0, v));
    if (next === value) return;
    setValueState(next);
    onChange?.(next);
  };
  // The value under the pointer: which icon, and with `half`, which half of it.
  const at = (e: MouseEvent<HTMLSpanElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const x = (rtl ? box.right - e.clientX : e.clientX - box.left) / box.width;
    return Math.min(max, Math.max(step, Math.ceil((x * max) / step) * step));
  };
  const keyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const delta = { ArrowRight: rtl ? -step : step, ArrowUp: step, ArrowLeft: rtl ? step : -step, ArrowDown: -step }[e.key];
    if (delta !== undefined) set(value + delta);
    else if (e.key === "Home") set(0);
    else if (e.key === "End") set(max);
    else return;
    e.preventDefault();
  };

  return (
    <div
      className={cx("rating", size !== "md" && `rating--${size}`, interactive && "rating--interactive", disabled && "rating--disabled", hover !== null && "rating--preview", className)}
      {...(readOnly
        ? { role: "img", "aria-label": `${field.label ?? ariaLabel ?? t.rating}: ${text}` }
        : {
            role: "slider",
            tabIndex: disabled ? -1 : 0,
            "aria-label": field.label ?? ariaLabel ?? t.rating,
            "aria-valuemin": 0,
            "aria-valuemax": max,
            "aria-valuenow": value,
            "aria-valuetext": text,
            "aria-disabled": disabled || undefined,
            ...field.aria,
          })}
      onKeyDown={interactive ? keyDown : undefined}
    >
      <span
        className="rating__icons"
        aria-hidden
        onPointerMove={interactive ? (e) => setHover(at(e)) : undefined}
        onPointerLeave={() => setHover(null)}
        onClick={interactive ? (e) => { const v = at(e); set(v === value ? 0 : v); setHover(null); } : undefined}
      >
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className="rating__item" style={{ "--rating-fill": `${Math.min(1, Math.max(0, shown - i)) * 100}%` } as CSSProperties}>
            <Icon name={icon} className="rating__empty" />
            <span className="rating__fill">
              <Icon name={icon} />
            </span>
            {hover !== null && Math.ceil(hover) - 1 === i && <span className="tooltip__content tooltip__content--visible rating__tip">{hover}</span>}
          </span>
        ))}
      </span>
      {label !== undefined && <span className="rating__label">{label}</span>}
    </div>
  );
}
