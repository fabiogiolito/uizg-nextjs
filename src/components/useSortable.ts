"use client";

import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";

export type UseSortableOptions = {
  /** Ids of the items, in their current order. */
  ids: string[];
  /** Direction the items flow in. Horizontal moves with Alt+Left / Alt+Right and follows the writing direction; vertical with Alt+Up / Alt+Down. */
  orientation: "horizontal" | "vertical";
  /** Receives the ids in their new order, and the one that moved. Leave undefined to turn reordering off. */
  onReorder?: (ids: string[], moved: string) => void;
  /** What to focus in an item after it moves by keyboard. Defaults to the item itself. */
  focusTarget?: (item: HTMLElement) => HTMLElement | null | undefined;
};

/** Fields where Alt+Arrow already means something: moving the caret or opening a picker. */
const EDITABLE = 'input:not([type="checkbox"], [type="radio"], [type="button"]), textarea, select, [contenteditable="true"]';

/**
 * Reordering by drag and by keyboard for a controlled list. Spread `containerProps` on the list and
 * `itemProps(id)` on each item, keyed by id. Dragging reorders live: crossing the middle of another item
 * moves the dragged one to its place. Alt+Arrow moves the item holding focus, which keeps it.
 */
export function useSortable<T extends HTMLElement = HTMLElement>({ ids, orientation, onReorder, focusTarget }: UseSortableOptions) {
  const [dragging, setDragging] = useState<string | null>(null);
  const ref = useRef<T>(null);
  const refocus = useRef<string | null>(null);

  useEffect(() => {
    if (refocus.current === null) return;
    const item = ref.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(refocus.current)}"]`);
    refocus.current = null;
    if (!item) return;
    (focusTarget ? focusTarget(item) : item)?.focus();
    item.scrollIntoView({ block: "nearest", inline: "nearest" });
  });

  const move = (from: number, to: number) => {
    if (!onReorder || from < 0 || to < 0 || to >= ids.length || from === to) return false;
    const next = [...ids];
    next.splice(to, 0, ...next.splice(from, 1));
    onReorder(next, ids[from]);
    return true;
  };

  const vertical = orientation === "vertical";
  const [prev, next] = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  const isRtl = (el: Element) => !vertical && getComputedStyle(el).direction === "rtl";

  const onKeyDown = (e: KeyboardEvent<T>) => {
    if (!onReorder || !e.altKey || (e.key !== prev && e.key !== next)) return;
    const target = e.target as HTMLElement;
    const item = target.closest<HTMLElement>("[data-id]");
    const from = ids.indexOf(item?.dataset.id ?? "");
    if (!item || from < 0 || target.closest(EDITABLE)) return;
    e.preventDefault();
    if (move(from, from + ((e.key === next) !== isRtl(item) ? 1 : -1))) refocus.current = ids[from];
  };

  const onDragOver = (e: DragEvent<HTMLElement>, over: string) => {
    if (dragging === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const from = ids.indexOf(dragging);
    const to = ids.indexOf(over);
    if (from === to) return;
    const r = e.currentTarget.getBoundingClientRect();
    const pastMiddle = vertical ? e.clientY > r.top + r.height / 2 : (e.clientX > r.left + r.width / 2) !== isRtl(e.currentTarget);
    if ((to > from) === pastMiddle) move(from, to);
  };

  return {
    /** Id of the item being dragged, for styling. */
    dragging,
    /** Spread on the element holding the items. */
    containerProps: { ref, onKeyDown },
    /** Spread on each item. `text` is what dropping it in another app pastes; defaults to the id. */
    itemProps: (id: string, text = id) => ({
      "data-id": id,
      "aria-keyshortcuts": onReorder ? `Alt+${prev} Alt+${next}` : undefined,
      draggable: !!onReorder,
      onDragStart: (e: DragEvent<HTMLElement>) => {
        // Not when the drag started in a sortable nested inside this item.
        const from = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-id]") : null;
        if (from && from.dataset.id !== id) return;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", text);
        setDragging(id);
      },
      onDragOver: (e: DragEvent<HTMLElement>) => onDragOver(e, id),
      onDrop: (e: DragEvent<HTMLElement>) => e.preventDefault(),
      onDragEnd: () => setDragging(null),
    }),
    /** Focus an item after the next render, e.g. the neighbor of one being removed. */
    focusAfterRender: (id: string | null) => {
      refocus.current = id;
    },
  };
}
