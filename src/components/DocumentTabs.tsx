"use client";

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { scrollIntoNearest } from "./scroll";
import { Button } from "./Button";
import { Icon, type IconType } from "./Icon";
import { navItems, navTarget } from "./keyboard";
import { panelId, tabId } from "./Tabs";
import { useSortable } from "./useSortable";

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
export function DocumentTabs({ items, value, defaultValue, onChange, onClose, onReorder, onAdd, addLabel: addProp, id, "aria-label": ariaLabel, className }: DocumentTabsProps) {
  const t = useLabels();
  const addLabel = addProp ?? t.newTab;
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const [focused, setFocused] = useState<string | null>(null);
  const active = value ?? internal;
  const { dragging, announcement, containerProps, itemProps, focusAfterRender } = useSortable<HTMLDivElement>({
    ids: items.map((i) => i.value),
    orientation: "horizontal",
    onReorder: onReorder && ((values) => onReorder(values)),
  });
  const { ref: listRef } = containerProps;
  const domId = (v: string) => (id ? tabId(id, v) : undefined);
  const tabStop = items.some((i) => i.value === focused) ? focused : items.some((i) => i.value === active) ? active : items[0]?.value;

  const select = (v: string) => {
    setInternal(v);
    onChange?.(v);
  };

  useEffect(() => {
    if (active) scrollIntoNearest(listRef.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(active)}"]`));
  }, [active, listRef]);

  const close = (tab: DocumentTab) => {
    if (tab.closable === false || !onClose) return;
    // Keep keyboard focus in the list when the focused tab goes away.
    if (listRef.current?.contains(document.activeElement)) {
      const i = items.indexOf(tab);
      focusAfterRender((items[i + 1] ?? items[i - 1])?.value ?? null);
    }
    onClose(tab.value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    containerProps.onKeyDown(e);
    if (e.defaultPrevented) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>('[role="tab"]');
    const tab = items.find((i) => i.value === el?.dataset.id);
    if (!tab) return;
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
          const sortable = itemProps(tab.value, label);
          return (
            <div
              key={tab.value}
              {...sortable}
              role="tab"
              id={domId(tab.value)}
              aria-controls={id && panelId(id, tab.value)}
              aria-selected={isActive}
              aria-keyshortcuts={[closable && "Delete", sortable["aria-keyshortcuts"]].filter(Boolean).join(" ") || undefined}
              tabIndex={tab.value === tabStop ? 0 : -1}
              title={tab.title}
              className={cx("document-tabs__tab", isActive && "document-tabs__tab--active", onReorder && "document-tabs__tab--draggable", tab.dirty && "document-tabs__tab--dirty", dragging === tab.value && "document-tabs__tab--dragging")}
              onFocus={() => setFocused(tab.value)}
              onClick={() => select(tab.value)}
              // Middle-click closes; preventing its mousedown stops the browser's autoscroll.
              onMouseDown={(e) => e.button === 1 && e.preventDefault()}
              onAuxClick={(e) => {
                if (e.button === 1) close(tab);
              }}
            >
              {tab.icon && <Icon name={tab.icon} className="document-tabs__icon" />}
              <span className="document-tabs__label">{tab.label}</span>
              {tab.dirty && <span className="visually-hidden">, {t.unsaved}</span>}
              {closable ? (
                <Button
                  variant="ghost"
                  size="sm"
                  icon="x"
                  leading={<span className="document-tabs__dot" aria-hidden />}
                  tabIndex={-1}
                  className="document-tabs__close"
                  aria-label={t.closeTab(label)}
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
      {onReorder && <div className="visually-hidden" aria-live="polite">{announcement}</div>}
    </div>
  );
}
