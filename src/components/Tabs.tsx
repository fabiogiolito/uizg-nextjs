"use client";

import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import type { IconType } from "./Icon";
import { navItems, navTarget } from "./keyboard";
import { scrollIntoNearest } from "./scroll";

export type TabItem = {
  value: string;
  label: ReactNode;
  icon?: IconType;
  /** Extra element after the label, e.g. a Badge with a count. */
  trailing?: ReactNode;
  disabled?: boolean;
};

export type TabsProps = {
  items: TabItem[];
  /** Controlled value. Leave undefined for uncontrolled. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: "sm" | "md" | "lg";
  /** Tabs share the full width equally. */
  block?: boolean;
  /** Content aligned to the end of the tab row, e.g. a search input or actions. */
  trailing?: ReactNode;
  className?: string;
  /** Extra elements rendered inline after the tabs. They keep their own look. */
  children?: ReactNode;
  /** Links each tab to the TabPanel with the same `tabsId` and value. */
  id?: string;
  /** Names the tab list for screen readers when nothing visible does. */
  "aria-label"?: string;
};

export const tabId = (id: string, value: string) => `${id}-tab-${value}`;
export const panelId = (id: string, value: string) => `${id}-panel-${value}`;

/**
 * Horizontal tabs with an underline indicator. Each tab is a wrapper holding a ghost button,
 * so other buttons placed in the row are not styled as tabs. Only the selected tab is a Tab stop;
 * arrow keys, Home and End move between tabs, and Enter or Space selects the focused one.
 * Tabs that don't fit scroll sideways inside the row.
 */
export function Tabs({ items, value, defaultValue, onChange, size = "md", block, trailing, className, children, id, "aria-label": ariaLabel }: TabsProps) {
  const [internal, setInternal] = useState(defaultValue ?? items.find((i) => !i.disabled)?.value);
  const active = value ?? internal;
  const select = (v: string) => {
    setInternal(v);
    onChange?.(v);
  };
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => scrollIntoNearest(listRef.current?.querySelector<HTMLElement>(".tabs__tab--active")), [active]);
  // The Tab stop is the selected tab, or the first enabled one when none is selected.
  const tabStop = items.find((i) => i.value === active && !i.disabled)?.value ?? items.find((i) => !i.disabled)?.value;
  return (
    <div className={cx("tabs", block && "tabs--block", className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className="tabs__list"
        onKeyDown={(e) => {
          const target = navTarget(e, navItems(e.currentTarget, '[role="tab"]'), "horizontal");
          if (!target) return;
          e.preventDefault();
          target.focus();
        }}
      >
        {items.map((item) => {
          const isActive = item.value === active;
          return (
            <div key={item.value} className={cx("tabs__tab", isActive && "tabs__tab--active")}>
              <Button
                variant="ghost"
                size={size}
                icon={item.icon}
                role="tab"
                id={id && tabId(id, item.value)}
                aria-controls={id && panelId(id, item.value)}
                aria-selected={isActive}
                tabIndex={item.value === tabStop ? 0 : -1}
                disabled={item.disabled}
                onClick={() => select(item.value)}
              >
                {item.label}
                {item.trailing}
              </Button>
            </div>
          );
        })}
      </div>
      {children}
      {trailing && <div className="tabs__trailing">{trailing}</div>}
    </div>
  );
}

export type TabPanelProps = HTMLAttributes<HTMLDivElement> & {
  /** The `id` given to Tabs. */
  tabsId: string;
  /** The tab this panel belongs to. */
  value: string;
};

/** Content for one tab, labelled by it. Render only the selected tab's panel. */
export function TabPanel({ tabsId, value, ...rest }: TabPanelProps) {
  return <div role="tabpanel" id={panelId(tabsId, value)} aria-labelledby={tabId(tabsId, value)} tabIndex={0} {...rest} />;
}
