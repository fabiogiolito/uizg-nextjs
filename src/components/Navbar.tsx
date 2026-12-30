import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";
import { Labelled } from "./Locale";

export type NavbarProps = {
  /** Logo or product name, at the start. */
  brand?: ReactNode;
  /** Buttons at the end: search, account, settings. */
  actions?: ReactNode;
  /** Stick to the top of the scrolling page. */
  sticky?: boolean;
  "aria-label"?: string;
  className?: string;
  /** NavbarLinks, after the brand. They scroll sideways when there isn't room. */
  children?: ReactNode;
};

/** Top navigation bar: brand, links and actions in one row. */
export function Navbar({ brand, actions, sticky, "aria-label": label, className, children }: NavbarProps) {
  return (
    <header className={cx("navbar", sticky && "navbar--sticky", className)}>
      {brand && <div className="navbar__brand">{brand}</div>}
      <Labelled as="nav" className="navbar__links" labelKey="mainNavigation" aria-label={label}>{children}</Labelled>
      {actions && <div className="navbar__actions">{actions}</div>}
    </header>
  );
}

export type NavbarLinkProps = {
  href: string;
  /** The page being shown: marked with aria-current. */
  current?: boolean;
  /** Link component to render, e.g. Next's Link. Defaults to a plain anchor. */
  as?: ElementType;
  children: ReactNode;
};

export function NavbarLink({ href, current, as: Comp = "a", children }: NavbarLinkProps) {
  return <Comp href={href} className="navbar__link" aria-current={current ? "page" : undefined}>{children}</Comp>;
}
