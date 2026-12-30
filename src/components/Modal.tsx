"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { useLabels } from "./Locale";
import { TextPair } from "./TextPair";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Custom header content in place of title and description; the close button stays at its end. Without a header, title or description the close button floats in the top corner. */
  header?: ReactNode;
  /**
   * sm: quick alerts and confirmations.
   * md: forms and short content.
   * lg: long content, the body scrolls inside the modal.
   * xl: wide layouts like side-by-side panels, around 1024px.
   * full: takes most of the viewport.
   */
  size?: "sm" | "md" | "lg" | "xl" | "full";
  footer?: ReactNode;
  /** Hide the close button in the header. */
  hideClose?: boolean;
  /** Accessible name of the close button, "Close" by default. */
  closeLabel?: string;
  /** Clicking the backdrop closes the modal. */
  dismissible?: boolean;
  /** false: open beside the page instead of over it, with no backdrop, focus trap or scroll lock, e.g. a tool panel. */
  modal?: boolean;
  /** alertdialog: interrupts with something that needs an answer, like a ConfirmDialog. */
  role?: "alertdialog";
  /** Accessible name when there is no title, e.g. for a dialog that is only a search field. */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
  /** Rendered on the dialog itself, outside the scrolling panel, e.g. a Drawer's resize handle. */
  edge?: ReactNode;
  children?: ReactNode;
};

/**
 * Built on the native dialog element, so focus trapping, Escape, returning focus to the opener and
 * top-layer stacking come for free. The title names the dialog, the description describes it, and
 * the page behind does not scroll while it is open.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  header,
  size = "md",
  footer,
  hideClose,
  closeLabel,
  dismissible = true,
  modal = true,
  role,
  "aria-label": ariaLabel,
  className,
  style,
  edge,
  children,
}: ModalProps) {
  const t = useLabels();
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (modal) dialog.showModal();
      else dialog.show();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, modal]);

  // A header row only when there's something to put in it; otherwise the close button floats in the corner.
  const hasHeader = !!(header || title || description);
  const close = !hideClose && <Button variant="ghost" size="sm" icon="x" aria-label={closeLabel ?? t.close} onClick={onClose} className={cx("modal__close", !hasHeader && "modal__close--floating")} />;
  return (
    <dialog
      ref={ref}
      role={role}
      aria-label={title ? undefined : ariaLabel}
      aria-labelledby={title ? `${id}-title` : undefined}
      aria-describedby={title && description ? `${id}-description` : undefined}
      className={cx("modal", size !== "md" && `modal--${size}`, className)}
      style={style}
      // The event arrives a moment after closing; ignore it when the dialog was opened again meanwhile.
      onClose={(e) => { if (!e.currentTarget.open) onClose(); }}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
    >
      {edge}
      <div className="modal__panel">
        {hasHeader ? (
          <div className="modal__header">
            {header ?? <TextPair size="lg" titleAs="h2" title={title} description={description} titleId={`${id}-title`} descriptionId={`${id}-description`} className="modal__title" />}
            {close}
          </div>
        ) : (
          close
        )}
        {children && <div className="modal__body">{children}</div>}
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </dialog>
  );
}
