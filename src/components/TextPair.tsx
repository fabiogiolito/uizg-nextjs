import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";

export type TextPairProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Controls the type scale of both lines. */
  size?: "sm" | "md" | "lg" | "title";
  align?: "start" | "center";
  /** Tag used for the title, defaults to a paragraph so it fits anywhere. */
  titleAs?: ElementType;
  /** Ids for the two lines, so a dialog or region can point aria-labelledby/aria-describedby at them. */
  titleId?: string;
  descriptionId?: string;
  /** An Avatar or icon before the text. An Avatar is sized to both lines; an icon or anything smaller sits on the title's line. */
  leading?: ReactNode;
  className?: string;
};

/** Title + description with a tighter gap than regular stack spacing. */
export function TextPair({ title, description, size = "md", align = "start", titleAs, titleId, descriptionId, leading, className }: TextPairProps) {
  const Title = titleAs ?? "p";
  const text = (
    <div className={cx("text-pair", size !== "md" && `text-pair--${size}`, align === "center" && "text-pair--center", !leading && className)}>
      <Title id={titleId} className="text-pair__title">{title}</Title>
      {description && <p id={descriptionId} className="text-pair__description">{description}</p>}
    </div>
  );
  if (!leading) return text;
  return (
    <div className={cx("text-pair-row", size !== "md" && `text-pair-row--${size}`, !description && "text-pair-row--single", className)}>
      <span className="text-pair-row__leading">{leading}</span>
      {text}
    </div>
  );
}
