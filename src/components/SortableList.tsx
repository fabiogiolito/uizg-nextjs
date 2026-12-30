"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { ButtonProps } from "./Button";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { useSortable } from "./useSortable";

export type SortableItemState = {
  /** This item is being dragged. The list already dims it. */
  dragging: boolean;
  /** With `handle`: spread on a Button to make it the grip. Empty otherwise. */
  handleProps: ButtonProps;
};

export type SortableListProps<T> = {
  items: T[];
  getId: (item: T) => string;
  /** Name of an item, for the grip's label and the "Moved Billing to position 2 of 5" announcement. Defaults to the id. */
  getLabel?: (item: T) => string;
  renderItem: (item: T, state: SortableItemState) => ReactNode;
  /** Receives the items in their new order. */
  onReorder: (items: T[]) => void;
  /** Reorder from a grip button only: render `<Button {...handleProps} />` in each item. Otherwise the whole item drags and takes focus. */
  handle?: boolean;
  "aria-label"?: string;
  className?: string;
};

/** A vertical list you reorder by dragging, or with Alt+Up / Alt+Down. You render the items. */
export function SortableList<T>({ items, getId, getLabel = getId, renderItem, onReorder, handle, "aria-label": ariaLabel, className }: SortableListProps<T>) {
  const t = useLabels();
  const [message, setMessage] = useState("");
  // The browser doesn't update :hover during a native drag, so a grip that moved away from the pointer stays lit
  // until the mouse moves after the drop. Grip hover is off from drag start until then.
  const [settling, setSettling] = useState(false);
  const { dragging, containerProps, itemProps } = useSortable<HTMLUListElement>({
    ids: items.map(getId),
    orientation: "vertical",
    onReorder: (ids, moved) => {
      const byId = new Map(items.map((item) => [getId(item), item]));
      onReorder(ids.map((id) => byId.get(id)!));
      setMessage(t.movedTo(getLabel(byId.get(moved)!), ids.indexOf(moved) + 1, ids.length));
    },
    // Moved from a control inside the item: focus stays on that control.
    focusTarget: (item) => (item.contains(document.activeElement) ? (document.activeElement as HTMLElement) : handle ? item.querySelector<HTMLElement>(".sortable-list__handle") : item),
  });
  useEffect(() => {
    if (!settling || dragging !== null) return;
    const done = () => setSettling(false);
    document.addEventListener("pointermove", done, { once: true });
    return () => document.removeEventListener("pointermove", done);
  }, [settling, dragging]);

  return (
    <div className={cx("sortable-list", settling && "sortable-list--settling", className)}>
      <ul role="list" aria-label={ariaLabel} className="sortable-list__items" {...containerProps}>
        {items.map((item) => {
          const id = getId(item);
          const label = getLabel(item);
          const { draggable, onDragStart, onDragEnd, "aria-keyshortcuts": shortcuts, ...target } = itemProps(id, label);
          const source = { draggable, onDragStart, onDragEnd, "aria-keyshortcuts": shortcuts };
          const handleProps: ButtonProps = handle
            ? {
                ...source,
                variant: "ghost",
                size: "sm",
                icon: "gripVertical",
                className: "sortable-list__handle",
                "aria-label": t.reorder(label),
                onDragStart: (e) => {
                  // Drag a picture of the whole item, not just the grip.
                  const li = e.currentTarget.closest("li")!;
                  const r = li.getBoundingClientRect();
                  e.dataTransfer.setDragImage(li, e.clientX - r.left, e.clientY - r.top);
                  onDragStart(e);
                  setSettling(true);
                },
              }
            : {};
          return (
            <li
              key={id}
              {...target}
              {...(!handle && { ...source, tabIndex: 0, "aria-label": label })}
              className={cx("sortable-list__item", dragging === id && "sortable-list__item--dragging")}
            >
              {renderItem(item, { dragging: dragging === id, handleProps })}
            </li>
          );
        })}
      </ul>
      <div className="visually-hidden" aria-live="polite">{message}</div>
    </div>
  );
}
