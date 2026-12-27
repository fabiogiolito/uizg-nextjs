"use client";

import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { cx } from "./cx";
import { Attachment, type AttachmentData } from "./Attachment";

export type AttachmentListProps = {
  attachments: AttachmentData[];
  size?: "sm" | "md";
  /** "wrap" flows onto more lines; "scroll" keeps one line that scrolls sideways. */
  layout?: "wrap" | "scroll";
  /** Shows each item's remove button; Delete or Backspace on a focused item removes it too. */
  onRemove?: (id: string) => void;
  /** Makes each item a button. */
  onClick?: (attachment: AttachmentData) => void;
  /** Drag to reorder, or Alt+Left / Alt+Right on a focused item. Receives the ids in their new order. */
  onReorder?: (ids: string[]) => void;
  /** Retry button on failed attachments (those with error). */
  onRetry?: (id: string) => void;
  "aria-label"?: string;
  className?: string;
};

/** A row of Attachments that can be removed, clicked and reordered. Wraps or scrolls when it runs out of room. */
export function AttachmentList({ attachments, size = "md", layout = "wrap", onRemove, onClick, onReorder, onRetry, "aria-label": ariaLabel = "Attachments", className }: AttachmentListProps) {
  const [dragging, setDragging] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // The item to focus after the next render: the moved one after a reorder, a neighbor after a remove.
  const refocus = useRef<string | null>(null);
  // Items are focusable themselves only when nothing inside is (no onClick) but the keyboard can act on them.
  const itemFocusable = !onClick && !!(onReorder || onRemove);

  useEffect(() => {
    if (!refocus.current) return;
    const li = listRef.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(refocus.current)}"]`);
    (itemFocusable ? li : li?.querySelector<HTMLElement>("button.attachment"))?.focus();
    li?.scrollIntoView({ block: "nearest", inline: "nearest" });
    refocus.current = null;
  });

  const move = (from: number, to: number) => {
    if (!onReorder || to < 0 || to >= attachments.length || from === to) return;
    const ids = attachments.map((a) => a.id);
    ids.splice(to, 0, ...ids.splice(from, 1));
    onReorder(ids);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>("[data-id]");
    const i = attachments.findIndex((a) => a.id === li?.dataset.id);
    if (!li || i < 0) return;
    const rtl = getComputedStyle(li).direction === "rtl";
    if (onReorder && e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      refocus.current = attachments[i].id;
      move(i, i + ((e.key === "ArrowRight") !== rtl ? 1 : -1));
    } else if (onRemove && (e.key === "Delete" || e.key === "Backspace")) {
      e.preventDefault();
      refocus.current = (attachments[i + 1] ?? attachments[i - 1])?.id ?? null;
      onRemove(attachments[i].id);
    }
  };

  // Dragging reorders live: crossing the middle of another item moves the dragged one to its place.
  const onDragOver = (e: DragEvent<HTMLElement>, to: number) => {
    if (!dragging) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const from = attachments.findIndex((a) => a.id === dragging);
    if (from === to) return;
    const r = e.currentTarget.getBoundingClientRect();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    if ((to > from) === ((e.clientX > r.left + r.width / 2) !== rtl)) move(from, to);
  };

  const shortcuts = [onReorder && "Alt+ArrowLeft Alt+ArrowRight", onRemove && "Delete"].filter(Boolean).join(" ") || undefined;
  return (
    <ul ref={listRef} role="list" aria-label={ariaLabel} className={cx("attachment-list", layout === "scroll" && "attachment-list--scroll", className)} onKeyDown={onKeyDown}>
      {attachments.map((a, i) => (
        <li
          key={a.id}
          data-id={a.id}
          tabIndex={itemFocusable ? 0 : undefined}
          aria-label={itemFocusable ? a.name : undefined}
          aria-keyshortcuts={itemFocusable ? shortcuts : undefined}
          draggable={!!onReorder}
          className={cx("attachment-list__item", dragging === a.id && "attachment-list__item--dragging")}
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", a.name);
            setDragging(a.id);
          }}
          onDragOver={(e) => onDragOver(e, i)}
          onDrop={(e) => e.preventDefault()}
          onDragEnd={() => setDragging(null)}
        >
          <Attachment attachment={a} size={size} onRemove={onRemove && (() => onRemove(a.id))} onClick={onClick && (() => onClick(a))} onRetry={onRetry && (() => onRetry(a.id))} />
        </li>
      ))}
    </ul>
  );
}
