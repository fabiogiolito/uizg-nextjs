"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "./cx";

export type BottomBarProps = {
  /** Buttons at the end. Without children they fill the width. */
  actions?: ReactNode;
  /** narrow: only up to 640px wide, for a page that shows its actions elsewhere on larger screens. */
  show?: "narrow" | "always";
  /** Keep bottom toasts above the bar. Turn it off for a bar that isn't at the bottom of the window, such as a preview. */
  offsetToasts?: boolean;
  /** Names the bar and makes it a landmark, e.g. "Order". */
  "aria-label"?: string;
  className?: string;
  /** Summary at the start, e.g. a TextPair with the total. */
  children?: ReactNode;
};

/**
 * A bar that stays at the bottom of the window with a summary and the page's main action. Make it the last child of
 * the page's scrolling wrapper: it takes its own space there, so it never covers the end of the page. It grows with
 * the phone's home indicator, given `viewportFit: "cover"` in the app's viewport settings.
 */
export function BottomBar({ actions, show = "narrow", offsetToasts = true, "aria-label": ariaLabel, className, children }: BottomBarProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Toasts and scroll-padding read the height from <html>. It is 0 while the bar is hidden.
  // ponytail: one bar at a time; with two on a page the last one measured wins.
  useEffect(() => {
    const bar = ref.current;
    if (!bar || !offsetToasts) return;
    const root = document.documentElement.style;
    const observer = new ResizeObserver(() => root.setProperty("--bottom-bar-height", `${bar.offsetHeight}px`));
    observer.observe(bar, { box: "border-box" });
    return () => {
      observer.disconnect();
      root.removeProperty("--bottom-bar-height");
    };
  }, [offsetToasts]);

  return (
    <div ref={ref} role={ariaLabel ? "region" : undefined} aria-label={ariaLabel} className={cx("bottom-bar", show === "narrow" && "bottom-bar--narrow", className)}>
      {children && <div className="bottom-bar__summary">{children}</div>}
      {actions && <div className="bottom-bar__actions">{actions}</div>}
    </div>
  );
}
