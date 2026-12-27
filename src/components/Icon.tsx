"use client";

import { cloneElement, createContext, createElement, isValidElement, useContext, type ReactElement, type ReactNode } from "react";
import { cx } from "./cx";
import { iconNode, type IconName } from "./icons";

export type { IconName } from "./icons";

/**
 * A Lucide name, or an element from any icon library: `<HeartIcon />` from Heroicons, Phosphor,
 * lucide-react, react-icons... The element gets the `icon` class (size and color) and is only
 * bundled if the app imports it, so other libraries add nothing to uizg.
 */
export type IconType = IconName | ReactElement<{ className?: string }>;

export type IconProps = {
  name: IconType;
  className?: string;
  /** Accessible label. Omit for decorative icons. */
  label?: string;
};

/** Turns an icon name into an element from another library, or returns nothing to keep the Lucide icon. */
export type IconRenderer = (name: IconName) => ReactElement<{ className?: string }> | null | undefined;

const IconContext = createContext<IconRenderer | undefined>(undefined);

/**
 * Swaps the icon library for every icon below it, including the ones components draw themselves
 * (chevrons, close buttons, checkmarks). Names it doesn't map stay Lucide. Select option icons stay Lucide.
 */
export function IconProvider({ render, children }: { render: IconRenderer; children: ReactNode }) {
  return <IconContext value={render}>{children}</IconContext>;
}

/** Inline Lucide icon sized by --icon-size and colored by currentColor. */
export function Icon({ name: given, className, label }: IconProps) {
  const render = useContext(IconContext);
  const name = (typeof given === "string" && render?.(given)) || given;
  if (isValidElement(name)) {
    return cloneElement(name, {
      className: cx("icon", className, name.props.className),
      role: label ? "img" : undefined,
      "aria-label": label,
      "aria-hidden": label ? undefined : true,
    } as Record<string, unknown>);
  }
  const node = iconNode(name);
  return (
    <svg
      className={cx("icon", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {node?.map(([tag, attrs], i) => createElement(tag, { ...attrs, key: i }))}
    </svg>
  );
}
