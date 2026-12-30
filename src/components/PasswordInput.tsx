"use client";

import { useState, type KeyboardEvent } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Input, type InputProps } from "./Input";
import { useLabels } from "./Locale";

export type PasswordStrength = 0 | 1 | 2 | 3;

/**
 * A rough score: 0 empty, 1 weak, 2 fair, 3 strong. Length counts most, then mixing lowercase,
 * uppercase, digits and symbols. Pass your own function (e.g. zxcvbn) for real checks.
 */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((r) => r.test(password)).length;
  if (password.length >= 12 && kinds >= 3) return 3;
  if (password.length >= 8 && kinds >= 2) return 2;
  return 1;
}

export type PasswordInputProps = Omit<InputProps, "type" | "trailing" | "append"> & {
  /** Show a weak / fair / strong meter under the field. A function replaces the built-in score. */
  strength?: boolean | ((password: string) => PasswordStrength);
};

/**
 * An Input with a show/hide button at the end. Optionally a strength meter under it, and a hint
 * while Caps Lock is on. Both are announced politely to screen readers.
 */
export function PasswordInput({ strength, size, disabled, className, value, defaultValue, onChange, onKeyDown, onKeyUp, onBlur, autoComplete, ...rest }: PasswordInputProps) {
  const t = useLabels();
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const [text, setText] = useState(String(defaultValue ?? ""));
  const current = value === undefined ? text : String(value);
  const score = strength ? (typeof strength === "function" ? strength : passwordStrength)(current) : 0;
  const readCaps = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState("CapsLock"));
  const btn = size === "lg" ? "md" : size === "xs" ? "xs" : "sm";
  return (
    <div className={cx("password-input", className)}>
      <Input
        {...rest}
        size={size}
        disabled={disabled}
        type={shown ? "text" : "password"}
        autoComplete={autoComplete ?? (strength ? "new-password" : "current-password")}
        spellCheck={false}
        value={value}
        defaultValue={defaultValue}
        onChange={(e) => {
          setText(e.target.value);
          onChange?.(e);
        }}
        onKeyDown={(e) => {
          readCaps(e);
          onKeyDown?.(e);
        }}
        onKeyUp={(e) => {
          readCaps(e);
          onKeyUp?.(e);
        }}
        onBlur={(e) => {
          setCaps(false);
          onBlur?.(e);
        }}
        trailing={<Button size={btn} variant="ghost" icon={shown ? "eyeOff" : "eye"} aria-label={t.showPassword} aria-pressed={shown} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={() => setShown(!shown)} className="password-input__toggle" />}
      />
      {/* Always rendered so changes inside are announced. */}
      <div className="password-input__status" aria-live="polite">
        {strength && score !== 0 && (
          <div className={`password-input__strength password-input__strength--${score}`}>
            <span className="password-input__bars" aria-hidden>
              <span />
              <span />
              <span />
            </span>
            <span className="password-input__level"><span className="visually-hidden">{t.passwordStrengthPrefix} </span>{t.passwordStrength(score)}</span>
          </div>
        )}
        {caps && (
          <span className="password-input__caps">
            <Icon name="arrowBigUp" />
            {t.capsLock}
          </span>
        )}
      </div>
    </div>
  );
}
