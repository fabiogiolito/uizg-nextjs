import type { CSSProperties } from "react";
import { cx } from "./cx";

export type SkeletonProps = {
  /** text: lines of copy. circle: an avatar. rect: an image, card or any block. */
  shape?: "text" | "circle" | "rect";
  /** Number of text lines; the last one is shorter so it reads as a paragraph. */
  lines?: number;
  /** Width; a number is pixels. Text and rect fill the container by default. */
  width?: number | string;
  /** Height for rect, diameter for circle. Defaults to the control height. */
  height?: number | string;
  /** Turn the sweep off and keep a static placeholder. */
  animate?: boolean;
  className?: string;
};

/**
 * Grey placeholders that stand in for content while it loads. Hidden from screen readers; mark the
 * region that is loading with aria-busy="true" (and announce the result) instead. The sweep reuses
 * Shimmer's keyframes and stops under prefers-reduced-motion.
 */
export function Skeleton({ shape = "text", lines = 1, width, height, animate = true, className }: SkeletonProps) {
  const size = width ?? height;
  const style: CSSProperties = shape === "circle" ? { width: size, height: size } : { width, height };
  const classes = cx("skeleton", `skeleton--${shape}`, animate && "skeleton--animate", className);
  if (shape !== "text" || lines <= 1) return <span aria-hidden="true" className={classes} style={style} />;
  return (
    <span aria-hidden="true" className="skeleton-lines" style={{ width }}>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className={cx(classes, i === lines - 1 && "skeleton--last")} />
      ))}
    </span>
  );
}
