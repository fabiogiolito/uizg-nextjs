"use client";

import { cloneElement, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, type ButtonProps } from "./Button";
import { useLabels } from "./Locale";
import { Tooltip } from "./Tooltip";

export type CopyButtonProps = Omit<ButtonProps, "onClick" | "icon" | "children" | "value"> & {
  /** Text to copy: a string, a promise of one, or a function returning either. */
  value: string | Promise<string> | (() => string | Promise<string>);
  /** Label while idle. Omit for an icon-only button. */
  children?: ReactNode;
  /** Label after copying. Defaults to "Copied". */
  copiedLabel?: ReactNode;
  /** How long the copied state shows, in ms. */
  resetAfter?: number;
  /** Where the copy/check icon goes. */
  iconPosition?: "leading" | "trailing" | "none";
  onCopied?: (text: string) => void;
};

/** A Button that copies text to the clipboard and briefly confirms it. Icon-only, its tooltip says what it does, then "Copied". */
export function CopyButton({ value, children, copiedLabel: copiedProp, resetAfter = 2000, iconPosition = "leading", onCopied, "aria-label": ariaLabel, ...rest }: CopyButtonProps) {
  const t = useLabels();
  const copiedLabel = copiedProp === undefined ? t.copied : copiedProp;
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const copy = async () => {
    const text = await (typeof value === "function" ? value() : value);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older or restricted contexts: fall back to a temporary textarea.
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    onCopied?.(text);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), resetAfter);
  };

  const button = (
    <Button
      {...rest}
      icon={iconPosition === "leading" ? (copied ? "check" : "copy") : undefined}
      trailingIcon={iconPosition === "trailing" ? (copied ? "check" : "copy") : undefined}
      color={copied ? "success" : rest.color}
      aria-label={children ? ariaLabel : copied ? t.copied : (ariaLabel ?? t.copy)}
      aria-live="polite"
      onClick={copy}
    >
      {children ? (copied ? copiedLabel : children) : null}
    </Button>
  );
  if (children) return button;
  // The tooltip's wrapper takes the class, so a parent that positions the button (CodeBlock's corner) moves the wrapper too.
  return <Tooltip content={copied ? copiedLabel : (ariaLabel ?? t.copy)} open={copied} className={rest.className}>{cloneElement(button, { className: undefined })}</Tooltip>;
}
