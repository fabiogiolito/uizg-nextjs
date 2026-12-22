"use client";

import { cx } from "./cx";
import { Modal, type ModalProps } from "./Modal";

export type DrawerProps = Omit<ModalProps, "size"> & {
  /** Edge the panel slides in from. */
  side?: "left" | "right" | "bottom";
  /** Width for left and right drawers; bottom drawers fit their content. */
  size?: "sm" | "md" | "lg";
};

/**
 * A Modal that slides in from an edge and fills its height, for detail views, filters and settings.
 * Same native dialog, so focus trapping, Escape and returning focus come for free; the body scrolls
 * between a fixed header and footer.
 */
export function Drawer({ side = "right", size = "md", className, ...rest }: DrawerProps) {
  return <Modal {...rest} className={cx("drawer", `drawer--${side}`, size !== "md" && `drawer--${size}`, className)} />;
}
