import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import { TextPair, type TextPairProps } from "./TextPair";

export type CardProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  /** default: raised. surface: surface background. elevated: shadow instead of border. ghost: no box, content sits on whatever is behind. */
  variant?: "default" | "surface" | "elevated" | "ghost";
  /** Padding on all sides. */
  size?: "sm" | "md" | "lg";
  /** Horizontal padding, overrides `size`. */
  sizeX?: "sm" | "md" | "lg";
  /** Vertical padding, overrides `size`. */
  sizeY?: "sm" | "md" | "lg";
  /** Grow to fill a flex parent such as a Frame. As a section, fill the remaining height and scroll. */
  grow?: boolean;
  /** Children are Cards rendered as sections with dividers between them and no outer padding. true or "column" stacks them; "row" lays them out side by side. */
  sections?: boolean | "column" | "row";
  title?: ReactNode;
  /** TextPair size for the title; lg by default. */
  titleSize?: TextPairProps["size"];
  /** Tag used for the title, h3 by default, to fit the page's heading levels. The look stays the same. */
  titleAs?: TextPairProps["titleAs"];
  /** Shown directly under the title as a text pair. */
  description?: ReactNode;
  /** Content at the end of the header row, e.g. a Button or a Badge. */
  trailing?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/** A box with optional header, body and footer. Also the building block inside a Frame. */
export function Card({ variant = "default", size = "md", sizeX, sizeY, grow, sections, title, titleSize = "lg", titleAs = "h3", description, trailing, footer, className, children, ...rest }: CardProps) {
  return (
    <div
      {...rest}
      className={cx(
        "card",
        variant !== "default" && `card--${variant}`,
        size !== "md" && `card--${size}`,
        sizeX && `card--x-${sizeX}`,
        sizeY && `card--y-${sizeY}`,
        grow && "card--grow",
        sections && "card--sections",
        sections === "row" && "card--sections-row",
        className,
      )}
    >
      {(title || trailing) && (
        <div className="card__header">
          {title && <TextPair size={titleSize} titleAs={titleAs} title={title} description={description} className="card__title" />}
          {trailing}
        </div>
      )}
      {sections ? children : children && <div className="card__body">{children}</div>}
      {footer && <div className="card__footer">{footer}</div>}
    </div>
  );
}
