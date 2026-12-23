import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import { Icon, type IconType } from "./Icon";

export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "color" | "children"> & {
  /**
   * Style, same axis as Button. default: page background with a neutral border. fill: solid color
   * with contrasting text. flat: tinted background, no border. outline: colored border on a
   * transparent background. ghost: text only.
   */
  variant?: "default" | "fill" | "outline" | "flat" | "ghost";
  color?: "default" | "primary" | "success" | "warning" | "danger";
  dot?: boolean;
  icon?: IconType;
  className?: string;
  children: ReactNode;
};

export function Badge({ variant = "default", color = "default", dot, icon, className, children, ...rest }: BadgeProps) {
  return (
    <span {...rest} className={cx("badge", variant !== "default" && `badge--${variant}`, color !== "default" && `badge--${color}`, className)}>
      {dot && <span className="badge__dot" />}
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}
