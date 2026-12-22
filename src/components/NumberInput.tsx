"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Input, type InputProps } from "./Input";

export type NumberInputProps = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step" | "prepend" | "append" | "trailing" | "leading"> & {
  /** Controlled value; null when empty. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Step for PageUp / PageDown. Defaults to step × 10. */
  largeStep?: number;
  /** Shown after the number inside the field, e.g. "kg" or "%". */
  unit?: ReactNode;
  /** Hide the − and + buttons. Keys still step the value. */
  hideStepper?: boolean;
};

/** The buttons do not take focus from the field, so typing continues after a click. */
const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault();
const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/**
 * A number field with − and + buttons. The input is a spinbutton: ArrowUp/Down step by step,
 * PageUp/Down by largeStep, Home/End jump to min and max. Typing is free; the value is parsed,
 * clamped and rounded to the step's decimals on blur or Enter. The buttons stay out of the tab order.
 */
export function NumberInput({ value: valueProp, defaultValue = null, onValueChange, min, max, step = 1, largeStep = step * 10, unit, hideStepper, size, disabled, className, onBlur, onKeyDown, ...rest }: NumberInputProps) {
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const [draft, setDraft] = useState<string | null>(null);

  const clamp = (n: number) => {
    const c = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
    return Number(c.toFixed(Math.max(decimals(step), decimals(min ?? 0))));
  };
  const commit = (n: number | null) => {
    setDraft(null);
    const next = n === null || Number.isNaN(n) ? null : clamp(n);
    if (next === value) return;
    setValueState(next);
    onValueChange?.(next);
  };
  const parse = (text: string) => (text.trim() === "" ? null : Number(text.replace(",", ".")));
  const stepBy = (d: number) => {
    const current = draft !== null ? parse(draft) : value;
    // An empty field starts from min, or 0.
    commit(current === null || Number.isNaN(current) ? (min ?? 0) : current + d);
  };

  const keyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    const delta = { ArrowUp: step, ArrowDown: -step, PageUp: largeStep, PageDown: -largeStep }[e.key];
    if (delta !== undefined) {
      e.preventDefault();
      stepBy(delta);
    } else if (e.key === "Home" && min !== undefined) {
      e.preventDefault();
      commit(min);
    } else if (e.key === "End" && max !== undefined) {
      e.preventDefault();
      commit(max);
    } else if (e.key === "Enter" && draft !== null) commit(parse(draft));
  };

  const atMin = value !== null && min !== undefined && value <= min;
  const atMax = value !== null && max !== undefined && value >= max;
  const btn = size === "lg" ? "md" : "sm";

  return (
    <Input
      {...rest}
      size={size}
      disabled={disabled}
      className={cx("number-input", className)}
      type="text"
      inputMode={decimals(step) ? "decimal" : "numeric"}
      autoComplete="off"
      role="spinbutton"
      aria-valuenow={value ?? undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      value={draft ?? (value === null ? "" : String(value))}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={keyDown}
      onBlur={(e) => {
        if (draft !== null) commit(parse(draft));
        onBlur?.(e);
      }}
      leading={hideStepper ? undefined : <Button size={btn} variant="ghost" icon="minus" tabIndex={-1} aria-label="Decrease" disabled={disabled || atMin} onMouseDown={keepFocus} onClick={() => stepBy(-step)} className="number-input__step" />}
      trailing={
        <>
          {unit && <span className="number-input__unit">{unit}</span>}
          {!hideStepper && <Button size={btn} variant="ghost" icon="plus" tabIndex={-1} aria-label="Increase" disabled={disabled || atMax} onMouseDown={keepFocus} onClick={() => stepBy(step)} className="number-input__step" />}
        </>
      }
    />
  );
}
