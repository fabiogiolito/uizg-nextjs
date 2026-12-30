"use client";

import { useId, useState, type SyntheticEvent } from "react";
import { cx } from "./cx";
import { useFieldControl } from "./Input";
import { useLabels } from "./Locale";

export type OneTimeCodeInputProps = {
  /** Number of characters. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  /** Called once every box is filled. */
  onComplete?: (code: string) => void;
  /** Letters as well as digits. Letters are uppercased. */
  alphanumeric?: boolean;
  /** A dash between the two halves, e.g. 123–456. */
  separator?: boolean;
  /** Marks the code as wrong. Inside a Field, its error does the same. */
  error?: boolean;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  autoFocus?: boolean;
  name?: string;
  /** Accessible name when there is no Field label. */
  "aria-label"?: string;
  className?: string;
};

/**
 * Boxes for a verification code. Underneath is one real input (autocomplete="one-time-code"), so typing
 * moves to the next box, Backspace to the previous one, and pasting or SMS autofill fills every box.
 * The boxes only draw its characters.
 */
export function OneTimeCodeInput({ length = 6, value: valueProp, defaultValue = "", onChange, onComplete, alphanumeric, separator, error, size = "md", disabled, autoFocus, name, "aria-label": ariaLabel, className }: OneTimeCodeInputProps) {
  const t = useLabels();
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const id = useId();
  const field = useFieldControl();
  const invalid = error || !!field.aria["aria-invalid"];
  // Editing happens at the end only: the caret always sits after the last character.
  const toEnd = (e: SyntheticEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    el.setSelectionRange(el.value.length, el.value.length);
  };
  const set = (text: string) => {
    const next = text.replace(alphanumeric ? /[^a-z0-9]/gi : /\D/g, "").toUpperCase().slice(0, length);
    if (next === value) return;
    setValueState(next);
    onChange?.(next);
    if (next.length === length) onComplete?.(next);
  };
  const half = Math.ceil(length / 2);
  return (
    <div className={cx("otp", `otp--${size}`, invalid && "otp--error", disabled && "otp--disabled", className)}>
      {Array.from({ length }, (_, i) => (
        <span key={i} className="otp__group" aria-hidden>
          {separator && i === half && <span className="otp__separator" />}
          <span className={cx("otp__box", i === Math.min(value.length, length - 1) && "otp__box--active", value[i] && "otp__box--filled")}>{value[i]}</span>
        </span>
      ))}
      <input
        id={id}
        name={name}
        className="otp__control"
        {...field.aria}
        aria-invalid={invalid || undefined}
        aria-label={field.label ? undefined : (ariaLabel ?? t.verificationCode)}
        type="text"
        inputMode={alphanumeric ? "text" : "numeric"}
        pattern={alphanumeric ? `[A-Za-z0-9]{${length}}` : `\\d{${length}}`}
        autoComplete="one-time-code"
        autoCapitalize={alphanumeric ? "characters" : "off"}
        spellCheck={false}
        autoFocus={autoFocus}
        disabled={disabled}
        value={value}
        onChange={(e) => set(e.target.value)}
        onPaste={(e) => {
          // A pasted code replaces what is there, spaces and dashes dropped.
          e.preventDefault();
          set(e.clipboardData.getData("text"));
        }}
        onFocus={toEnd}
        onSelect={toEnd}
      />
    </div>
  );
}
