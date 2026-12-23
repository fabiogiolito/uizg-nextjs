import type { AllHTMLAttributes, ElementType, ReactNode } from "react";
import { cx } from "./cx";

export type TextProps = Omit<AllHTMLAttributes<HTMLElement>, "children" | "size" | "as"> & {
  as?: ElementType;
  size?: "display" | "title" | "lg" | "body" | "sm" | "xs" | "label";
  tone?: "default" | "muted" | "subtle";
  mono?: boolean;
  relaxed?: boolean;
  weight?: "regular" | "medium" | "bold";
  /** Tabular figures, so numbers line up and don't shift width as they change. */
  numeric?: boolean;
  className?: string;
  children: ReactNode;
};

const defaultTag: Record<NonNullable<TextProps["size"]>, ElementType> = {
  display: "h1",
  title: "h2",
  lg: "p",
  body: "p",
  sm: "p",
  xs: "p",
  label: "span",
};

export function Text({
  as,
  size = "body",
  tone = "default",
  mono,
  relaxed,
  weight,
  numeric,
  className,
  children,
  ...rest
}: TextProps) {
  const Tag = as ?? defaultTag[size];
  return (
    <Tag
      {...rest}
      className={cx(
        "text",
        `text--${size}`,
        tone !== "default" && `text--${tone}`,
        mono && "text--mono",
        relaxed && "text--relaxed",
        weight && weight !== "regular" && `text--${weight}`,
        numeric && "text--numeric",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
