"use client";

import { useState, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import type { IconType } from "./Icon";
import { navItems, navTarget } from "./keyboard";
import { useFieldControl } from "./Input";

export type SegmentedItem = {
  value: string;
  /** Omit for an icon-only option; pass `title` for accessibility. */
  label?: ReactNode;
  icon?: IconType;
  title?: string;
  /** Content after the label, e.g. a count. */
  trailing?: ReactNode;
  disabled?: boolean;
};

export type SegmentedProps = {
  items: SegmentedItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** xs is sm's height with smaller text. */
  size?: "xs" | "sm" | "md" | "lg";
  block?: boolean;
  className?: string;
  /** Names the group for screen readers, e.g. "View". */
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

/**
 * Segmented selector. Options are ghost buttons; the active one is a raised default button.
 * Behaves like a radio group: one Tab stop, and arrow keys move to and select the next option.
 */
export function Segmented({ items, value, defaultValue, onChange, size = "md", block, className, ...aria }: SegmentedProps) {
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const active = value ?? internal;
  const select = (v: string) => {
    setInternal(v);
    onChange?.(v);
  };
  const field = useFieldControl();
  const tabStop = items.find((i) => i.value === active && !i.disabled)?.value ?? items.find((i) => !i.disabled)?.value;
  return (
    <div
      role="radiogroup"
      // Inside a Field, the field's label names the group and its hint describes it.
      aria-label={aria["aria-label"] ?? (aria["aria-labelledby"] ? undefined : field.label)}
      aria-labelledby={aria["aria-labelledby"]}
      aria-describedby={field.aria["aria-describedby"]}
      className={cx("segmented", size !== "md" && `segmented--${size}`, block && "segmented--block", className)}
      onKeyDown={(e) => {
        const target = navTarget(e, navItems(e.currentTarget, '[role="radio"]'), "both");
        if (!target) return;
        e.preventDefault();
        target.focus();
        target.click();
      }}
    >
      {items.map((item) => {
        const isActive = item.value === active;
        return (
          <Button
            key={item.value}
            variant={isActive ? "default" : "ghost"}
            size={size}
            icon={item.icon}
            role="radio"
            aria-checked={isActive}
            tabIndex={item.value === tabStop ? 0 : -1}
            aria-label={item.title}
            title={item.title}
            disabled={item.disabled}
            className={cx("segmented__option", isActive && "segmented__option--active")}
            onClick={() => select(item.value)}
          >
            {item.label}
            {item.trailing}
          </Button>
        );
      })}
    </div>
  );
}
