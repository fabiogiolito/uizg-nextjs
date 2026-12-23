"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Divider } from "./Divider";
import { cx } from "./cx";
import { navTarget } from "./keyboard";

const CONTROL = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';
const TEXT_ENTRY = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]), textarea, select, [contenteditable="true"]';

/** Controls the toolbar moves between. Controls of a nested radio group, tab list or menu keep their own keyboard handling. */
function controls(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>(CONTROL)).filter((el) => {
    const nested = el.closest('[role="radiogroup"], [role="tablist"], [role="menu"], [role="listbox"]');
    return !nested || !root.contains(nested);
  });
}

export type ToolbarProps = {
  /** default: raised bar. ghost: no box, just the layout and separators. */
  variant?: "default" | "ghost";
  /** Fill the container width. */
  block?: boolean;
  "aria-label"?: string;
  className?: string;
  children: ReactNode;
};

/**
 * A raised bar holding groups of controls. Groups are separated by a thin line. Members keep
 * their own styles, so a group can mix ghost buttons, toggles, a select and a filled button.
 * The toolbar is one Tab stop: arrow keys, Home and End move between its controls. Text fields
 * keep their arrow keys, so put one last.
 */
export function Toolbar({ variant = "default", block, className, children, ...rest }: ToolbarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const updateTabStops = () => {
    const items = ref.current ? controls(ref.current) : [];
    const stop = Math.min(current.current, items.length - 1);
    items.forEach((el, i) => (el.tabIndex = i === stop ? 0 : -1));
  };
  // Children may change on any render, so the Tab stops are refreshed after each one.
  useEffect(updateTabStops);
  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label={rest["aria-label"]}
      className={cx("toolbar", variant === "ghost" && "toolbar--ghost", block && "toolbar--block", className)}
      onFocus={(e) => {
        const i = controls(e.currentTarget).indexOf(e.target as HTMLElement);
        if (i < 0 || i === current.current) return;
        current.current = i;
        updateTabStops();
      }}
      onKeyDown={(e) => {
        // Keys from portaled menus bubble here through React; only the toolbar's own DOM counts.
        if (e.defaultPrevented || !e.currentTarget.contains(e.target as Node) || (e.target as HTMLElement).matches(TEXT_ENTRY)) return;
        const target = navTarget(e, controls(e.currentTarget), "horizontal");
        if (!target) return;
        e.preventDefault();
        target.focus();
      }}
    >
      {children}
    </div>
  );
}

export type ToolbarGroupProps = {
  /** Push this group (and the ones after it) to the end of the bar. */
  end?: boolean;
  className?: string;
  children: ReactNode;
};

export function ToolbarGroup({ end, className, children }: ToolbarGroupProps) {
  return <div className={cx("toolbar__group", end && "toolbar__group--end", className)}>{children}</div>;
}

/** Explicit separator, for use inside a group. Groups already get one between them. */
export function ToolbarSeparator() {
  return <Divider orientation="vertical" className="toolbar__separator" />;
}
