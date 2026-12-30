"use client";

import { useState } from "react";
import { Button, type ButtonProps } from "./Button";
import { cx } from "./cx";

export type ToggleButtonProps = Omit<ButtonProps, "href" | "active" | "aria-pressed"> & {
  /** Controlled pressed state. */
  pressed?: boolean;
  /** Initial pressed state when uncontrolled. */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
};

/**
 * A Button that stays pressed (aria-pressed). Pressed shows the accent on a soft tint, like a
 * selected ListItem; the fill variant is a default raised button while off and solid while on. Keep the label the
 * same in both states: the pressed state is what changes.
 */
export function ToggleButton({ pressed, defaultPressed = false, onPressedChange, variant, className, onClick, ...rest }: ToggleButtonProps) {
  const [own, setOwn] = useState(defaultPressed);
  const on = pressed ?? own;
  return (
    <Button
      {...rest}
      variant={variant === "fill" && !on ? "default" : variant}
      aria-pressed={on}
      className={cx(on && "button--pressed", className)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (pressed === undefined) setOwn(!on);
        onPressedChange?.(!on);
      }}
    />
  );
}
