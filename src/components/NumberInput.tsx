"use client";

import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Icon, type IconType } from "./Icon";
import { Input, useFieldControl, type InputProps } from "./Input";
import { useLabels, useProvidedLocale } from "./Locale";

export type NumberInputProps = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step" | "prepend" | "append" | "trailing" | "leading" | "icon"> & {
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
  /** Put the − and + buttons in the tab order, and announce the value they set. For steppers people mostly tap, like a quantity in a cart. */
  focusableStepper?: boolean;
  /** What is being counted, e.g. "Chicken bowl": the buttons read "Add one Chicken bowl", and the field "Quantity of Chicken bowl" unless it has a label. */
  itemLabel?: string;
  /** Short label at the start inside the field, e.g. "X" or "W". Drag it sideways to scrub the value. A string also names the field. */
  leading?: ReactNode;
  /** Icon at the start inside the field, e.g. a rotation glyph. Also scrubs. */
  icon?: IconType;
  /** Several selected objects disagree: the field is empty with a "Mixed" placeholder until edited. */
  mixed?: boolean;
};

/** The buttons do not take focus from the field, so typing continues after a click. */
const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault();
const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/**
 * A number field with − and + buttons. The input is a spinbutton: ArrowUp/Down step by step,
 * Shift+ArrowUp/Down and PageUp/Down by largeStep, Escape reverts what was typed, Home/End jump to min and max. Typing is free; the value is parsed,
 * clamped and rounded to the step's decimals on blur or Enter. The buttons stay out of the tab order
 * unless `focusableStepper` is set.
 * The leading label or icon scrubs the value when dragged, as in design-tool inspectors.
 */
export function NumberInput({ value: valueProp, defaultValue = null, onValueChange, min, max, step = 1, largeStep = step * 10, unit, hideStepper, focusableStepper, itemLabel, leading, icon, mixed, size, disabled, placeholder, className, onBlur, onKeyDown, "aria-label": ariaLabel, ...rest }: NumberInputProps) {
  const t = useLabels();
  const locale = useProvidedLocale();
  const field = useFieldControl();
  // Typing takes either separator; what's shown follows the provider.
  const comma = !!locale && (0.5).toLocaleString(locale).includes(",");
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const [draft, setDraft] = useState<string | null>(null);
  // What a button press set. The id re-announces the same number after it was typed over.
  const [pressed, setPressed] = useState({ id: 0, text: "" });
  const show = (n: number) => (comma ? String(n).replace(".", ",") : String(n));

  const clamp = (n: number) => {
    const c = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
    return Number(c.toFixed(Math.max(decimals(step), decimals(min ?? 0))));
  };
  const commit = (n: number | null) => {
    setDraft(null);
    const next = n === null || Number.isNaN(n) ? null : clamp(n);
    if (next === value) return next;
    setValueState(next);
    onValueChange?.(next);
    return next;
  };
  const parse = (text: string) => (text.trim() === "" ? null : Number(text.replace(",", ".")));
  const stepBy = (d: number) => {
    const current = draft !== null ? parse(draft) : value;
    // An empty or mixed field starts from min, or 0.
    return commit(current === null || Number.isNaN(current) || (mixed && draft === null) ? (min ?? 0) : current + d);
  };

  const press = (d: number) => {
    const next = stepBy(d);
    if (focusableStepper && next !== null) setPressed((p) => ({ id: p.id + 1, text: show(next) }));
  };

  const keyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    const arrow = e.shiftKey ? largeStep : step;
    const delta = { ArrowUp: arrow, ArrowDown: -arrow, PageUp: largeStep, PageDown: -largeStep }[e.key];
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
    else if (e.key === "Escape" && draft !== null) {
      e.preventDefault();
      e.stopPropagation();
      setDraft(null);
    }
  };

  // Dragging the leading label or icon sideways scrubs: one step per 2px, Shift for largeStep.
  const scrub = (e: PointerEvent<HTMLSpanElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const start = mixed || value === null ? (min ?? 0) : value;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => commit(start + Math.round((ev.clientX - startX) / 2) * (ev.shiftKey ? largeStep : step));
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  };
  const scrubEl = (leading || icon) && (
    <span className="number-input__scrub" onPointerDown={scrub} aria-hidden>
      {icon && <Icon name={icon} />}
      {leading}
    </span>
  );

  const atMin = value !== null && min !== undefined && value <= min;
  const atMax = value !== null && max !== undefined && value >= max;
  const btn = size === "lg" ? "md" : size === "xs" ? "xs" : "sm";

  const stepButton = (d: number, atEnd: boolean) => {
    const label = d < 0 ? t.decrease : t.increase;
    const named = d < 0 ? t.removeStep : t.addStep;
    return (
      <Button
        size={btn}
        variant="ghost"
        icon={d < 0 ? "minus" : "plus"}
        tabIndex={focusableStepper ? undefined : -1}
        aria-label={itemLabel ? named(itemLabel, show(step)) : label}
        // In the tab order it only looks disabled at the end, so it keeps focus.
        disabled={disabled || (!focusableStepper && atEnd)}
        aria-disabled={(focusableStepper && !disabled && atEnd) || undefined}
        onMouseDown={keepFocus}
        onClick={() => { if (!atEnd) press(d); }}
        className="number-input__step"
      />
    );
  };

  const input = (
    <Input
      {...rest}
      size={size}
      disabled={disabled}
      className={cx("number-input", className)}
      type="text"
      inputMode={decimals(step) ? "decimal" : "numeric"}
      autoComplete="off"
      role="spinbutton"
      aria-label={ariaLabel ?? (itemLabel && !field.label ? t.quantityOf(itemLabel) : typeof leading === "string" ? leading : undefined)}
      aria-valuenow={mixed ? undefined : (value ?? undefined)}
      aria-valuetext={mixed ? t.mixed : undefined}
      placeholder={mixed ? t.mixed : placeholder}
      aria-valuemin={min}
      aria-valuemax={max}
      value={draft ?? (value === null || mixed ? "" : show(value))}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={keyDown}
      onBlur={(e) => {
        if (draft !== null) commit(parse(draft));
        onBlur?.(e);
      }}
      leading={hideStepper ? scrubEl || undefined : <>{scrubEl}{stepButton(-step, atMin)}</>}
      trailing={
        <>
          {unit && <span className="number-input__unit">{unit}</span>}
          {!hideStepper && stepButton(step, atMax)}
        </>
      }
    />
  );
  if (!focusableStepper || hideStepper) return input;
  return (
    <>
      {input}
      <span className="visually-hidden" aria-live="polite">{pressed.text && <span key={pressed.id}>{pressed.text}</span>}</span>
    </>
  );
}
