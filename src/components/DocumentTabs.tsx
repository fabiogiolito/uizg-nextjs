"use client";

import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { scrollIntoNearest } from "./scroll";
import { Button } from "./Button";
import { Icon, type IconType } from "./Icon";
import { navItems, navTarget } from "./keyboard";
import { panelId, tabId } from "./Tabs";

export type DocumentTab = {
  value: string;
  label: ReactNode;
  icon?: IconType;
  /** Unsaved changes: a dot that turns into the close button on hover. */
  dirty?: boolean;
  /** Set false for a tab that cannot be closed. */
  closable?: boolean;
  /** Full name or path, shown as a tooltip. */
  title?: string;
};

export type DocumentTabsProps = {
  items: DocumentTab[];
  /** Controlled active tab. Leave undefined for uncontrolled. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Close button, middle-click or Delete on a focused tab. Remove the item (and pick a new active one) here. */
  onClose?: (value: string) => void;
  /** Dragging a tab or Alt+Arrow on a focused one. Receives the values in their new order. */
  onReorder?: (values: string[]) => void;
  /** Shows a + button after the tabs. */
  onAdd?: () => void;
  addLabel?: string;
  /** Links each tab to the TabPanel with the same `tabsId` and value. */
  id?: string;
  "aria-label"?: string;
  className?: string;
};

const name = (label: ReactNode, fallback: string) => (typeof label === "string" ? label : fallback);

/**
 * Editor-style tabs for open documents. A tablist with one Tab stop: arrows, Home and End move,
 * Enter or Space activates, Delete closes and Alt+Arrow moves the focused tab. Tabs scroll
 * sideways when they overflow, with the active one kept in view.
 */
export function DocumentTabs({ items, value, defaultValue, onChange, onClose, onReorder, onAdd, addLabel = "New tab", id, "aria-label": ariaLabel, className }: DocumentTabsProps) {
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const [dragging, setDragging] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // A tab to focus after the next render: the moved tab after a reorder, a neighbor after a close.
  const refocus = useRef<string | null>(null);
  const active = value ?? internal;
  const domId = (v: string) => (id ? tabId(id, v) : undefined);
  const tabStop = items.some((i) => i.value === focused) ? focused : items.some((i) => i.value === active) ? active : items[0]?.value;

  const select = (v: string) => {
    setInternal(v);
    onChange?.(v);
  };
  const tabEl = (v: string) => listRef.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(v)}"]`);

  useEffect(() => {
    if (active) scrollIntoNearest(tabEl(active));
  }, [active]);
  useEffect(() => {
    if (!refocus.current) return;
    tabEl(refocus.current)?.focus();
    refocus.current = null;
  });

  const close = (tab: DocumentTab) => {
    if (tab.closable === false || !onClose) return;
    // Keep keyboard focus in the list when the focused tab goes away.
    if (listRef.current?.contains(document.activeElement)) {
      const i = items.indexOf(tab);
      refocus.current = (items[i + 1] ?? items[i - 1])?.value ?? null;
    }
    onClose(tab.value);
  };
  const move = (from: number, to: number) => {
    if (!onReorder || to < 0 || to >= items.length || from === to) return;
    const order = items.map((i) => i.value);
    order.splice(to, 0, ...order.splice(from, 1));
    onReorder(order);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[role="tab"]');
    const tab = items.find((i) => i.value === el?.dataset.value);
    if (!el || !tab) return;
    const i = items.indexOf(tab);
    const rtl = getComputedStyle(el).direction === "rtl";
    if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight") && onReorder) {
      e.preventDefault();
      refocus.current = tab.value;
      return move(i, i + ((e.key === "ArrowRight") !== rtl ? 1 : -1));
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      return close(tab);
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      return select(tab.value);
    }
    const target = navTarget(e, navItems(e.currentTarget, '[role="tab"]'), "horizontal");
    if (!target) return;
    e.preventDefault();
    target.focus();
  };

  // Dragging reorders live: crossing the middle of another tab moves the dragged one to its place.
  const onDragOver = (e: DragEvent<HTMLElement>, over: DocumentTab) => {
    if (!dragging) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const from = items.findIndex((i) => i.value === dragging);
    const to = items.indexOf(over);
    if (from === to) return;
    const r = e.currentTarget.getBoundingClientRect();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const pastMiddle = (e.clientX > r.left + r.width / 2) !== rtl;
    if ((to > from) === pastMiddle) move(from, to);
  };

  return (
    <div className={cx("document-tabs", className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className="document-tabs__list"
        onKeyDown={onKeyDown}
        // A vertical wheel scrolls the strip sideways, as in editors.
        onWheel={(e) => {
          if (!e.deltaX && listRef.current) listRef.current.scrollLeft += e.deltaY;
        }}
      >
        {items.map((tab) => {
          const isActive = tab.value === active;
          const closable = tab.closable !== false && !!onClose;
          const label = name(tab.label, tab.value);
          return (
            <div
              key={tab.value}
              role="tab"
              id={domId(tab.value)}
              data-value={tab.value}
              aria-controls={id && panelId(id, tab.value)}
              aria-selected={isActive}
              aria-keyshortcuts={[closable && "Delete", onReorder && "Alt+ArrowLeft Alt+ArrowRight"].filter(Boolean).join(" ") || undefined}
              tabIndex={tab.value === tabStop ? 0 : -1}
              title={tab.title}
              draggable={!!onReorder}
              className={cx("document-tabs__tab", isActive && "document-tabs__tab--active", tab.dirty && "document-tabs__tab--dirty", dragging === tab.value && "document-tabs__tab--dragging")}
              onFocus={() => setFocused(tab.value)}
              onClick={() => select(tab.value)}
              // Middle-click closes; preventing its mousedown stops the browser's autoscroll.
              onMouseDown={(e) => e.button === 1 && e.preventDefault()}
              onAuxClick={(e) => {
                if (e.button === 1) close(tab);
              }}
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", label);
                setDragging(tab.value);
              }}
              onDragOver={(e) => onDragOver(e, tab)}
              onDrop={(e) => e.preventDefault()}
              onDragEnd={() => setDragging(null)}
            >
              {tab.icon && <Icon name={tab.icon} className="document-tabs__icon" />}
              <span className="document-tabs__label">{tab.label}</span>
              {tab.dirty && <span className="visually-hidden">, unsaved</span>}
              {closable ? (
                <Button
                  variant="ghost"
                  size="sm"
                  icon="x"
                  leading={<span className="document-tabs__dot" aria-hidden />}
                  tabIndex={-1}
                  className="document-tabs__close"
                  aria-label={`Close ${label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    close(tab);
                  }}
                />
              ) : (
                tab.dirty && <span className="document-tabs__close" aria-hidden><span className="document-tabs__dot" /></span>
              )}
            </div>
          );
        })}
      </div>
      {onAdd && <Button variant="ghost" size="sm" icon="plus" aria-label={addLabel} title={addLabel} className="document-tabs__add" onClick={onAdd} />}
    </div>
  );
}
