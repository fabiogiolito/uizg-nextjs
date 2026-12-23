import type { ReactNode } from "react";
import { cx } from "./cx";
import { Text } from "./Text";

export type DividerProps = {
  /** Horizontal rule across a column, or a vertical line between items in a row (e.g. toolbar groups). */
  orientation?: "horizontal" | "vertical";
  /** Line weight: default border width, or twice it. */
  weight?: "default" | "thick";
  /** Margin around the line: above and below when horizontal, either side when vertical. */
  spacing?: "none" | "sm" | "md" | "lg";
  /** Content centered between two lines, e.g. a date or "or". */
  children?: ReactNode;
  className?: string;
};

/** Horizontal or vertical rule; a horizontal one can carry centered content. */
export function Divider({ orientation = "horizontal", weight = "default", spacing = "none", children, className }: DividerProps) {
  const classes = cx("divider", orientation === "vertical" && "divider--vertical", weight === "thick" && "divider--thick", spacing !== "none" && `divider--spacing-${spacing}`, className);
  if (orientation === "vertical") return <hr aria-orientation="vertical" className={classes} />;
  if (children === undefined || children === null || children === false) {
    return <hr className={classes} />;
  }
  return (
    <div role="separator" className={cx(classes, "divider--labeled")}>
      <Text as="span" size="sm" tone="muted" className="divider__label">{children}</Text>
    </div>
  );
}
