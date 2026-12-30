"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { useLabels } from "./Locale";

export type AppShellProps = {
  /** The navigation column, usually a SideNav (which renders the nav landmark). */
  nav?: ReactNode;
  /** The top area beside the nav: search, page actions, account. Rendered in a header. */
  header?: ReactNode;
  /** Page content, rendered in main. It scrolls; nav and header stay put. */
  children?: ReactNode;
  /** Narrow widths only: whether the nav drawer is open. Controlled, or leave out for internal state. */
  navOpen?: boolean;
  onNavOpenChange?: (open: boolean) => void;
  /** Label of the menu button that opens the nav on narrow widths. */
  menuLabel?: string;
  /** Render header and main as plain divs, for a shell embedded inside another page's landmarks (a docs preview). */
  landmarks?: boolean;
  /** Nav and header sit on the surface; main becomes a raised, rounded panel inset from the shell edge. */
  inset?: boolean;
  className?: string;
};

/**
 * Page frame: the nav column on the start side, a header across the top of the content and a
 * scrolling main region. Fills the height it is given. Below 640px of its own width the nav leaves
 * the layout and opens as a drawer from a menu button at the start of the header; Escape, the
 * backdrop or following a link closes it. On wide layouts the SideNav's own rail collapse applies.
 */
export function AppShell({ nav, header, children, navOpen: navOpenProp, onNavOpenChange, menuLabel, landmarks = true, inset, className }: AppShellProps) {
  const t = useLabels();
  const [navOpenState, setNavOpenState] = useState(false);
  const navOpen = navOpenProp ?? navOpenState;
  const navId = useId();
  const setNavOpen = (v: boolean) => {
    setNavOpenState(v);
    onNavOpenChange?.(v);
  };
  const Header = landmarks ? "header" : "div";
  const Main = landmarks ? "main" : "div";

  useEffect(() => {
    if (!navOpen) return;
    // Focus moves into the drawer; the next frame, once CSS has made it visible.
    const frame = requestAnimationFrame(() => [...(document.getElementById(navId)?.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input:not(:disabled)") ?? [])].find((el) => el.checkVisibility())?.focus());
    const onKey = (e: KeyboardEvent) => {
      // A menu or popover inside the nav handles its own Escape first and marks it handled.
      if (e.key !== "Escape" || e.defaultPrevented) return;
      setNavOpen(false);
      document.getElementById(`${navId}-menu`)?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navOpen]);

  return (
    <div className={cx("app-shell", navOpen && "app-shell--nav-open", !nav && "app-shell--no-nav", !header && "app-shell--no-header", inset && "app-shell--inset", className)}>
      {nav && (
        <>
          <div
            id={navId}
            className="app-shell__nav"
            onClick={(e) => {
              // Following a link in the drawer closes it, like a page change would.
              if (navOpen && (e.target as Element).closest("a")) setNavOpen(false);
            }}
            onBlur={(e) => {
              // Tabbing out of the drawer closes it, so focus never sits behind the backdrop.
              // Menus and popovers opened from the nav are portaled out of it but still count as inside.
              const to = e.relatedTarget as Element | null;
              if (navOpen && to && !e.currentTarget.contains(to) && !to.closest("[data-dropdown-chain], .popover__panel")) setNavOpen(false);
            }}
          >
            {nav}
          </div>
          <div className="app-shell__backdrop" aria-hidden onClick={() => setNavOpen(false)} />
        </>
      )}
      <Header className="app-shell__header">
        {nav && <Button id={`${navId}-menu`} variant="ghost" icon="menu" aria-label={menuLabel ?? t.openNavigation} aria-expanded={navOpen} aria-controls={navId} className="app-shell__menu" onClick={() => setNavOpen(!navOpen)} />}
        {header}
      </Header>
      <Main className="app-shell__main">{children}</Main>
    </div>
  );
}
