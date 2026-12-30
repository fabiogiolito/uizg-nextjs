"use client";

import type { ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Dropdown } from "./Dropdown";
import { Icon, type IconType } from "./Icon";
import { useLabels } from "./Locale";

export type TokenProps = {
  label: ReactNode;
  /** Small secondary label, e.g. "required". */
  meta?: ReactNode;
  /** One or several icons before the label, e.g. state flags. */
  icon?: IconType | IconType[];
  /** badge: filled pill. default: raised, like a Button. outline: transparent with a border. */
  variant?: "badge" | "default" | "outline";
  size?: "sm" | "md";
  onRemove?: () => void;
  /** Accessible name of the remove button, "Remove" by default, e.g. "Remove Ada". */
  removeLabel?: string;
  /** List content for a dropdown; the whole token (minus the remove button) opens it. */
  menu?: ReactNode;
  /** Shows a grab cursor and enables drag sorting from the parent. */
  draggable?: boolean;
  dragging?: boolean;
  className?: string;
};

/** A chip representing a selected item, with optional remove button and options menu. */
export function Token({ label, meta, icon, variant = "badge", size = "md", onRemove, removeLabel, menu, draggable, dragging, className, ...rest }: TokenProps & Record<string, unknown>) {
  const labels = useLabels();
  const content = (
    <>
      {icon && (Array.isArray(icon) ? icon : [icon]).map((i, n) => <Icon key={n} name={i} className="token__icon" />)}
      <span className="token__label">{label}</span>
      {meta && <span className="token__meta">{meta}</span>}
    </>
  );
  // A span, so it can sit in a paragraph; a div with a menu, since the Dropdown inside renders a div.
  const Tag = menu ? "div" : "span";
  return (
    <Tag
      className={cx("token", `token--${variant}`, size === "sm" && "token--sm", draggable && "token--draggable", dragging && "token--dragging", className)}
      draggable={draggable}
      {...rest}
    >
      {menu ? (
        <Dropdown className="token__menu" trigger={(t) => <Button {...t} variant="ghost" trailingIcon="chevronDown" className="token__body">{content}</Button>}>
          {menu}
        </Dropdown>
      ) : (
        content
      )}
      {onRemove && (
        <Button size="sm" variant="ghost" icon="x" aria-label={removeLabel ?? labels.remove} className="token__remove" onMouseDown={(e) => e.preventDefault()} onClick={onRemove} />
      )}
    </Tag>
  );
}
