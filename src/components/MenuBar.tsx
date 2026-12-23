"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Dropdown } from "./Dropdown";
import { navItems, navTarget } from "./keyboard";

export type MenuBarMenu = {
  label: string;
  /** ListItem, ListSection, ListDivider and SubMenu children, as in a Dropdown. */
  children: ReactNode;
  disabled?: boolean;
};

export type MenuBarProps = {
  menus: MenuBarMenu[];
  "aria-label"?: string;
  className?: string;
};

const TOP = ':scope > .dropdown > [role="menuitem"]';
type Focus = "first" | "last" | "menu";

/**
 * An in-window application menu bar (File, Edit, View) for apps without the native OS menu. A menubar
 * with one Tab stop: Left and Right move between menus, Down, Enter or Space open one, and inside an
 * open menu Left and Right switch to the neighboring menu. Once a menu is open, hovering another
 * title switches to it. Menus are Dropdowns, so SubMenus and shortcuts (ListItem trailing Kbd) work as there.
 */
export function MenuBar({ menus, "aria-label": ariaLabel, className }: MenuBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [stop, setStop] = useState(0);
  // Where focus goes in a menu opened by the bar itself (switching), applied once it has rendered.
  const pending = useRef<Focus | null>(null);
  // A menu just opened by hovering its title: the click that usually follows must not close it again.
  const hovered = useRef<number | null>(null);
  const triggers = () => (ref.current ? navItems(ref.current, TOP) : []);

  useEffect(() => {
    if (open === null || !pending.current) return;
    const trigger = ref.current?.querySelectorAll<HTMLElement>(TOP)[open];
    const menu = document.getElementById(trigger?.getAttribute("aria-controls") ?? "");
    const items = menu ? navItems(menu, '[role="menuitem"]') : [];
    const target = pending.current === "first" ? items[0] : pending.current === "last" ? items[items.length - 1] : menu;
    pending.current = null;
    (target ?? menu)?.focus({ preventScroll: true });
  }, [open]);

  const switchTo = (i: number, focus: Focus) => {
    pending.current = focus;
    setStop(i);
    setOpen(i);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const all = triggers();
    if (open !== null) {
      // Left or Right that no submenu handled: move to the neighboring menu, open.
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      const current = all.indexOf(ref.current!.querySelectorAll<HTMLElement>(TOP)[open]);
      const next = all[(current + ((e.key === "ArrowRight") !== rtl ? 1 : -1) + all.length) % all.length];
      e.preventDefault();
      return switchTo([...ref.current!.querySelectorAll(TOP)].indexOf(next), "first");
    }
    const target = navTarget(e, all, "horizontal", true);
    if (!target) return;
    e.preventDefault();
    target.focus();
  };

  return (
    <div ref={ref} role="menubar" aria-label={ariaLabel} className={cx("menu-bar", className)} onKeyDown={onKeyDown}>
      {menus.map((menu, i) => (
        <Dropdown
          key={menu.label}
          menuSize="sm"
          open={open === i}
          onOpenChange={(next) => {
            if (next) setStop(i);
            setOpen((o) => (next ? i : o === i ? null : o));
          }}
          trigger={(props, isOpen) => (
            <Button
              {...props}
              role="menuitem"
              variant="ghost"
              size="sm"
              disabled={menu.disabled}
              tabIndex={i === stop ? 0 : -1}
              className={cx("menu-bar__trigger", isOpen && "menu-bar__trigger--open")}
              onFocus={() => setStop(i)}
              onClick={(e) => {
                if (hovered.current === i) return void (hovered.current = null);
                props.onClick(e);
              }}
              onPointerEnter={() => {
                if (open === null || open === i || menu.disabled) return;
                hovered.current = i;
                switchTo(i, "menu");
              }}
              onPointerLeave={() => (hovered.current = null)}
            >
              {menu.label}
            </Button>
          )}
        >
          {menu.children}
        </Dropdown>
      ))}
    </div>
  );
}
