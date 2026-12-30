"use client";

import type { KeyboardEvent } from "react";
import { cx } from "./cx";
import { Attachment, type AttachmentData } from "./Attachment";
import { useLabels } from "./Locale";
import { useSortable } from "./useSortable";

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
export function AttachmentList({ attachments, size = "md", layout = "wrap", onRemove, onClick, onReorder, onRetry, "aria-label": ariaLabel, className }: AttachmentListProps) {
  const t = useLabels();
  // Items are focusable themselves only when nothing inside is (no onClick) but the keyboard can act on them.
  const itemFocusable = !onClick && !!(onReorder || onRemove);

  const { dragging, announcement, containerProps, itemProps, focusAfterRender } = useSortable<HTMLUListElement>({
    ids: attachments.map((a) => a.id),
    orientation: "horizontal",
    onReorder: onReorder && ((ids) => onReorder(ids)),
    focusTarget: (li) => (itemFocusable ? li : li.querySelector<HTMLElement>("button.attachment")),
  });

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    containerProps.onKeyDown(e);
    if (e.defaultPrevented || !onRemove || (e.key !== "Delete" && e.key !== "Backspace")) return;
    const li = (e.target as HTMLElement).closest<HTMLElement>("[data-id]");
    const i = attachments.findIndex((a) => a.id === li?.dataset.id);
    if (i < 0) return;
    e.preventDefault();
    focusAfterRender((attachments[i + 1] ?? attachments[i - 1])?.id ?? null);
    onRemove(attachments[i].id);
  };

  return (
    <>
    <ul {...containerProps} role="list" aria-label={ariaLabel ?? t.attachments} className={cx("attachment-list", layout === "scroll" && "attachment-list--scroll", className)} onKeyDown={onKeyDown}>
      {attachments.map((a) => {
        const sortable = itemProps(a.id, a.name);
        const shortcuts = [sortable["aria-keyshortcuts"], onRemove && "Delete"].filter(Boolean).join(" ") || undefined;
        return (
          <li
            key={a.id}
            {...sortable}
            tabIndex={itemFocusable ? 0 : undefined}
            aria-label={itemFocusable ? a.name : undefined}
            aria-keyshortcuts={itemFocusable ? shortcuts : undefined}
            className={cx("attachment-list__item", onReorder && "attachment-list__item--draggable", dragging === a.id && "attachment-list__item--dragging")}
          >
            <Attachment attachment={a} size={size} onRemove={onRemove && (() => onRemove(a.id))} onClick={onClick && (() => onClick(a))} onRetry={onRetry && (() => onRetry(a.id))} />
          </li>
        );
      })}
    </ul>
    {onReorder && <div className="visually-hidden" aria-live="polite">{announcement}</div>}
    </>
  );
}
