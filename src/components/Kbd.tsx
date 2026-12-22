import type { ReactNode } from "react";
import { cx } from "./cx";

export type KbdProps = {
  /** One chip per key, e.g. ["⌘", "K"]. Without it, children are a single key. */
  keys?: string[];
  className?: string;
  children?: ReactNode;
};

/** Keyboard keys as small chips, for shortcuts in menus, tooltips and help text. */
export function Kbd({ keys, className, children }: KbdProps) {
  return (
    <kbd className={cx("kbd", className)}>
      {(keys ?? [children]).map((k, i) => <kbd key={i} className="kbd__key">{k}</kbd>)}
    </kbd>
  );
}
