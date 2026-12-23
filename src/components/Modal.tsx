"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { TextPair } from "./TextPair";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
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
  /** Clicking the backdrop closes the modal. */
  dismissible?: boolean;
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
  size = "md",
  footer,
  hideClose,
  dismissible = true,
  "aria-label": ariaLabel,
  className,
  style,
  edge,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title ? undefined : ariaLabel}
      aria-labelledby={title ? `${id}-title` : undefined}
      aria-describedby={title && description ? `${id}-description` : undefined}
      className={cx("modal", size !== "md" && `modal--${size}`, className)}
      style={style}
      onClose={onClose}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
    >
      {edge}
      <div className="modal__panel">
        {(title || !hideClose) && (
          <div className="modal__header">
            {title && <TextPair size="lg" titleAs="h2" title={title} description={description} titleId={`${id}-title`} descriptionId={`${id}-description`} className="modal__title" />}
            {!hideClose && <Button variant="ghost" size="sm" icon="x" aria-label="Close" onClick={onClose} className="modal__close" />}
          </div>
        )}
        {children && <div className="modal__body">{children}</div>}
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </dialog>
  );
}
