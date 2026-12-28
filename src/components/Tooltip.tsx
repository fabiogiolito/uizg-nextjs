"use client";

import { cloneElement, Fragment, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "./cx";
import { getPortalRoot } from "./portal";

const supportsAnchor = typeof CSS !== "undefined" && CSS.supports("anchor-name", "--a");
const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

const OPEN_DELAY = 600;
/** Once one tooltip is showing, hovering another opens it at once and closes the first, as does
    moving to another within this window after the last one closed. So a toolbar waits once, not per button. */
const WARM_WINDOW = 500;
let lastHidden = 0;
let openTooltip: { current: () => void } | null = null;

export type TooltipProps = {
  content: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  /** Show it regardless of hover and focus, e.g. "Copied" for a moment after a click. */
  open?: boolean;
  className?: string;
  /** The element that shows the tooltip on hover or focus. */
  children: ReactNode;
};

/**
 * Tooltip shown after a short hover or on keyboard focus. The bubble is portaled to the end of body
 * and anchored to the trigger, so no container can clip or cover it, and it flips when near a
 * viewport edge. The text describes the trigger for screen readers, stays open while the pointer
 * is over it, and closes on Escape or a click. Touch never opens it, so keep essential information
 * out of tooltips.
 */
export function Tooltip({ content, side = "top", open, className, children }: TooltipProps) {
  const id = useId();
  const anchorName = `--tooltip-${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  const wrapRef = useRef<HTMLSpanElement>(null);
  const [hovered, setShownState] = useState(false);
  const shown = hovered || !!open;
  const [pos, setPos] = useState<CSSProperties>();
  const mounted = useMounted();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Stable handle the module uses to close this tooltip when another opens.
  const [hideNow] = useState(() => {
    const handle = { current: () => {} };
    handle.current = () => {
      clearTimeout(timer.current);
      setShownState(false);
      lastHidden = Date.now();
      if (openTooltip === handle) openTooltip = null;
    };
    return handle;
  });
  const setShown = (next: boolean) => {
    clearTimeout(timer.current);
    if (next) {
      if (openTooltip && openTooltip !== hideNow) openTooltip.current();
      openTooltip = hideNow;
      setShownState(true);
    } else if (hovered) hideNow.current();
  };
  const enter = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    clearTimeout(timer.current);
    if (openTooltip || Date.now() - lastHidden < WARM_WINDOW) setShown(true);
    else timer.current = setTimeout(() => setShown(true), OPEN_DELAY);
  };
  // A short grace period lets the pointer cross the gap onto the bubble.
  const leave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), 100);
  };

  useEffect(() => () => { clearTimeout(timer.current); if (openTooltip === hideNow) openTooltip = null; }, [hideNow]);
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShown(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  // Without anchor positioning, place the bubble from the trigger's rect.
  useLayoutEffect(() => {
    if (!shown || supportsAnchor) return;
    const r = wrapRef.current?.getBoundingClientRect();
    if (!r) return;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    setPos(
      side === "top" ? { left: cx, bottom: window.innerHeight - r.top, transform: "translateX(-50%)" }
      : side === "bottom" ? { left: cx, top: r.bottom, transform: "translateX(-50%)" }
      : side === "left" ? { right: window.innerWidth - r.left, top: cy, transform: "translateY(-50%)" }
      : { left: r.right, top: cy, transform: "translateY(-50%)" },
    );
  }, [shown, side]);

  const bubble = (
    <span
      role="tooltip"
      id={id}
      className={cx("tooltip__content", `tooltip__content--${side}`, shown && "tooltip__content--visible")}
      style={(supportsAnchor ? { positionAnchor: anchorName } : pos) as CSSProperties}
      onPointerEnter={() => clearTimeout(timer.current)}
      onPointerLeave={leave}
    >
      {content}
    </span>
  );

  // The description belongs on the focusable trigger itself; a wrapper span is not announced.
  const single = isValidElement<{ "aria-describedby"?: string }>(children) && children.type !== Fragment;
  const trigger = single
    ? cloneElement(children as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": cx(children.props["aria-describedby"], id) })
    : children;

  return (
    <span
      ref={wrapRef}
      className={cx("tooltip", className)}
      aria-describedby={single ? undefined : id}
      style={{ anchorName } as CSSProperties}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onPointerDown={() => setShown(false)}
      onFocus={(e) => {
        // Keyboard focus only; a click focusing the trigger should not pop the tooltip.
        if ((e.target as HTMLElement).matches(":focus-visible")) setShown(true);
      }}
      onBlur={() => setShown(false)}
    >
      {trigger}
      {mounted && createPortal(bubble, getPortalRoot())}
    </span>
  );
}
