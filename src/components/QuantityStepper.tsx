"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { NumberInput } from "./NumberInput";

export type QuantityStepperProps = {
  /** What is being counted, e.g. "Chicken bowl". Names the buttons and the field. */
  itemLabel: string;
  /** Controlled quantity. Leave undefined for uncontrolled. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  size?: "sm" | "md" | "lg";
  /** Text of the button at 0, "Add" by default. */
  addLabel?: string;
  disabled?: boolean;
  /** Fill the container's width. */
  block?: boolean;
  className?: string;
};

/**
 * How many of something to buy: an Add button at 0, then − 2 + in the same space. Going back to 0 brings the
 * button back. Focus stays on a button when the two swap, never in the field, so a phone's keyboard stays closed.
 */
export function QuantityStepper({ itemLabel, value: valueProp, defaultValue = 0, onValueChange, max, size = "md", addLabel, disabled, block, className }: QuantityStepperProps) {
  const t = useLabels();
  const [internal, setInternal] = useState(defaultValue);
  const value = valueProp ?? internal;
  const empty = value <= 0;
  const ref = useRef<HTMLDivElement>(null);
  const focusInside = useRef(false);
  const wasEmpty = useRef(empty);
  const swapping = useRef(false);
  // The id re-announces the same text, e.g. after the app emptied the cart in between.
  const [crossed, setCrossed] = useState({ id: 0, text: "" });

  const set = (next: number) => {
    if (next === value) return;
    if (next <= 0 !== empty) {
      swapping.current = true;
      setCrossed((c) => ({ id: c.id + 1, text: t.quantityIs(itemLabel, next) }));
    }
    setInternal(next);
    onValueChange?.(next);
  };

  // What had focus is gone after a swap: on to the last button, which is + or Add.
  useLayoutEffect(() => {
    swapping.current = false;
    if (wasEmpty.current === empty) return;
    wasEmpty.current = empty;
    if (focusInside.current) [...ref.current!.querySelectorAll("button")].pop()?.focus();
  }, [empty]);

  const add = addLabel ?? t.add;
  return (
    <div
      ref={ref}
      className={cx("quantity-stepper", block && "quantity-stepper--block", className)}
      onFocus={() => { focusInside.current = true; }}
      onKeyDown={(e) => {
        // The Enter that commits a typed 0, or is still held on −, would go on to press the Add button that gets focus.
        if (e.key === "Enter" && ((swapping.current && e.target instanceof HTMLInputElement) || (empty && e.repeat))) e.preventDefault();
      }}
      onBlur={(e) => { focusInside.current = e.currentTarget.contains(e.relatedTarget); }}
    >
      {empty ? (
        <Button size={size} aria-label={`${add} ${itemLabel}`} disabled={disabled || (max !== undefined && max < 1)} onClick={() => set(1)} className="quantity-stepper__add">{add}</Button>
      ) : (
        // An emptied field gives null, which leaves the value as it was.
        <NumberInput focusableStepper itemLabel={itemLabel} size={size} min={0} max={max} value={value} disabled={disabled} onValueChange={(next) => next !== null && set(next)} />
      )}
      <span className="visually-hidden" aria-live="polite">{crossed.text && <span key={crossed.id}>{crossed.text}</span>}</span>
    </div>
  );
}
