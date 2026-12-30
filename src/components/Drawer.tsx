"use client";

import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { Modal, type ModalProps } from "./Modal";

export type DrawerProps = Omit<ModalProps, "size" | "edge"> & {
  /** Edge the panel slides in from. */
  side?: "left" | "right" | "bottom";
  /** Width for left and right drawers; bottom drawers fit their content. */
  size?: "sm" | "md" | "lg";
  /** Drag the free edge (or focus it and use the arrow keys) to resize; double-click it to reset. */
  resizable?: boolean;
  /** Float the panel --layout-gap away from the viewport edges, rounded and bordered all round. */
  inset?: boolean;
  /** Smallest size in px when resizing: width, or height for a bottom drawer. */
  minSize?: number;
};

const STEP = 16;

/**
 * A Modal that slides in from an edge and fills its height, for detail views, filters and settings.
 * Same native dialog, so focus trapping, Escape and returning focus come for free; the body scrolls
 * between a fixed header and footer.
 */
export function Drawer({ side = "right", size = "md", resizable, inset, minSize = side === "bottom" ? 160 : 240, className, style, ...rest }: DrawerProps) {
  const t = useLabels();
  // px while resized; null keeps the size from the size prop (or, for a bottom drawer, the content).
  const [px, setPx] = useState<number | null>(null);
  const vertical = side === "bottom";
  const max = () => (vertical ? window.innerHeight : window.innerWidth) - 48; // ponytail: fixed 48px of page left visible
  const clamp = (n: number) => Math.round(Math.min(max(), Math.max(minSize, n)));
  // Growing moves the free edge away from the pinned one.
  const grow = side === "right" ? -1 : 1;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const dialog = e.currentTarget.parentElement;
    if (!dialog) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = dialog.getBoundingClientRect();
    const move = (ev: globalThis.PointerEvent) =>
      setPx(clamp(side === "right" ? rect.right - ev.clientX : side === "left" ? ev.clientX - rect.left : rect.bottom - ev.clientY));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const dialog = e.currentTarget.parentElement;
    if (!dialog) return;
    const now = px ?? (vertical ? dialog.offsetHeight : dialog.offsetWidth);
    const rtl = getComputedStyle(dialog).direction === "rtl";
    const dir = vertical
      ? { ArrowUp: 1, ArrowDown: -1 }[e.key]
      : { ArrowLeft: -grow * (rtl ? -1 : 1), ArrowRight: grow * (rtl ? -1 : 1) }[e.key];
    if (e.key === "Home") setPx(minSize);
    else if (e.key === "End") setPx(max());
    else if (dir) setPx(clamp(now + dir * STEP * (e.shiftKey ? 4 : 1)));
    else return;
    e.preventDefault();
  };

  const handle = resizable && (
    <div
      role="separator"
      aria-orientation={vertical ? "horizontal" : "vertical"}
      aria-label={t.resize}
      aria-valuenow={px ?? undefined}
      aria-valuemin={minSize}
      tabIndex={0}
      className="drawer__resize"
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onDoubleClick={() => setPx(null)}
    />
  );

  return (
    <Modal
      {...rest}
      edge={handle}
      style={px === null ? style : ({ ...style, "--drawer-size": `${px}px` } as CSSProperties)}
      className={cx("drawer", `drawer--${side}`, size !== "md" && `drawer--${size}`, inset && "drawer--inset", resizable && "drawer--resizable", className)}
    />
  );
}
