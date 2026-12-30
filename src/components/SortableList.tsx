"use client";

import type { ReactNode } from "react";
import { Button, type ButtonProps } from "./Button";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { useSortable } from "./useSortable";

export type SortableItemState = {
  /** This item is being dragged. The list already lifts it. */
  dragging: boolean;
  /** With `handle`: spread on a Button to make it the grip. Empty otherwise. */
  handleProps: ButtonProps;
  /** With `moveButtons`: the Move up and Move down buttons, to place anywhere in the item. null otherwise. */
  moveButtons: ReactNode;
};

export type SortableListProps<T> = {
  items: T[];
  getId: (item: T) => string;
  /** Name of an item, for its buttons' labels and the "Moved Billing to position 2 of 5" announcement. Defaults to the id. */
  getLabel?: (item: T) => string;
  renderItem: (item: T, state: SortableItemState) => ReactNode;
  /** Receives the items in their new order. */
  onReorder: (items: T[]) => void;
  /** Reorder from a grip button only: render `<Button {...handleProps} />` in each item. Otherwise the whole item drags and takes focus. */
  handle?: boolean;
  /** Fills `moveButtons` for renderItem with Move up and Move down buttons, for reordering without dragging. */
  moveButtons?: boolean;
  "aria-label"?: string;
  className?: string;
};

/** A vertical list you reorder by dragging, with Alt+Up / Alt+Down, or with buttons. You render the items. */
export function SortableList<T>({ items, getId, getLabel = getId, renderItem, onReorder, handle, moveButtons, "aria-label": ariaLabel, className }: SortableListProps<T>) {
  const t = useLabels();
  const { dragging, announcement, containerProps, itemProps, handleProps, move } = useSortable<HTMLUListElement>({
    ids: items.map(getId),
    orientation: "vertical",
    onReorder: (ids) => {
      const byId = new Map(items.map((item) => [getId(item), item]));
      onReorder(ids.map((id) => byId.get(id)!));
    },
    focusTarget: (item) => (handle ? item.querySelector<HTMLElement>(".sortable-list__handle") : item),
  });
  // At the ends the button only looks disabled, so it keeps focus.
  const moveButton = (id: string, delta: -1 | 1, label: string, atEnd: boolean) => (
    <Button variant="ghost" size="sm" icon={delta < 0 ? "arrowUp" : "arrowDown"} aria-label={label} aria-disabled={atEnd || undefined} className="sortable-list__move" onClick={() => move(id, delta)} />
  );

  return (
    <div className={cx("sortable-list", className)}>
      <ul role="list" aria-label={ariaLabel} className="sortable-list__items" {...containerProps}>
        {items.map((item, i) => {
          const id = getId(item);
          const label = getLabel(item);
          return (
            <li
              key={id}
              {...(handle ? { "data-id": id } : { ...itemProps(id, label), tabIndex: 0, "aria-label": label })}
              className={cx("sortable-list__item", !handle && "sortable-list__item--draggable", dragging === id && "sortable-list__item--dragging")}
            >
              {renderItem(item, {
                dragging: dragging === id,
                handleProps: handle ? { ...handleProps(id, label), variant: "ghost", size: "sm", icon: "gripVertical", className: "sortable-list__handle", "aria-label": t.reorder(label) } : {},
                moveButtons: moveButtons ? (
                  <span className="sortable-list__moves">
                    {moveButton(id, -1, t.moveUp(label), i === 0)}
                    {moveButton(id, 1, t.moveDown(label), i === items.length - 1)}
                  </span>
                ) : null,
              })}
            </li>
          );
        })}
      </ul>
      <div className="visually-hidden" aria-live="polite">{announcement}</div>
    </div>
  );
}
