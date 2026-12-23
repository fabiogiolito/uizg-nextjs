import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Icon, type IconType } from "./Icon";

export type StatusBarProps = {
  /** Items at the start: sync state, branch, errors. */
  children?: ReactNode;
  /** Items at the end: cursor position, encoding, zoom. */
  trailing?: ReactNode;
  className?: string;
};

/** The thin strip along the bottom of a desktop window with small status items, some of them clickable. */
export function StatusBar({ children, trailing, className }: StatusBarProps) {
  return (
    <footer className={cx("status-bar", className)}>
      {children}
      {trailing && <div className="status-bar__trailing">{trailing}</div>}
    </footer>
  );
}

export type StatusBarItemProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
  icon?: IconType;
  /** Tints the icon and text, e.g. danger for an error count. */
  color?: "default" | "primary" | "success" | "warning" | "danger";
  children?: ReactNode;
};

/** One status item. With onClick it is a small ghost Button; otherwise plain text. */
export function StatusBarItem({ icon, color = "default", className, children, onClick, ...rest }: StatusBarItemProps) {
  const classes = cx("status-bar__item", color !== "default" && `status-bar__item--${color}`, className);
  return onClick ? (
    <Button variant="ghost" size="sm" color={color} icon={icon} className={classes} onClick={onClick} {...rest}>
      {children}
    </Button>
  ) : (
    <span className={classes}>
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}
