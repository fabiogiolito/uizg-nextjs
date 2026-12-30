"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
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
  /** Clicking the backdrop closes the modal. false blocks only that: Escape and the close button still work. To block every way out, use preventClose. */
  dismissible?: boolean;
  /**
   * While true, Escape, the backdrop, the close button and the phone's back gesture do nothing and onClose isn't called,
   * e.g. while saving. You can still close it with open={false}. dismissible={false} blocks only the backdrop.
   */
  preventClose?: boolean;
  /**
   * Where focus goes after closing if it would be lost, e.g. because the button that opened the dialog is gone or disabled.
   * While the opener still works, focus returns to it. A heading used as the target needs tabIndex={-1}.
   * The opener has to disappear in the same update that closes the dialog. With server data, put both in one transition:
   * startTransition(() => { setOpen(false); router.refresh(); }).
   */
  returnFocus?: RefObject<HTMLElement | null> | (() => HTMLElement | null);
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

const show = (dialog: HTMLDialogElement, modal: boolean) => (modal ? dialog.showModal() : dialog.show());

/** After closing, focuses the target if focus is nowhere, still inside the closed dialog, or on an opener that was just disabled, which the browser is about to blur. */
function rescueFocus(dialog: HTMLDialogElement, target: ModalProps["returnFocus"]) {
  const el = document.activeElement;
  if (el && el !== document.body && !dialog.contains(el) && !el.matches(":disabled")) return;
  (typeof target === "function" ? target() : target?.current)?.focus();
}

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
  preventClose = false,
  returnFocus,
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

  const wasOpen = useRef(false);
  // The latest returnFocus, also for the cleanup on unmount.
  const target = useRef(returnFocus);
  useEffect(() => { target.current = returnFocus; });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) show(dialog, modal);
    if (!open && dialog.open) dialog.close();
    // Also after a native close such as Escape, once onClose has turned open off.
    if (!open && wasOpen.current) rescueFocus(dialog, target.current);
    wasOpen.current = open;
  }, [open, modal]);
  useEffect(() => {
    const dialog = ref.current;
    // Unmounted while open. Strict Mode also runs this with the dialog still on the page.
    return () => { if (dialog && !dialog.isConnected && wasOpen.current) rescueFocus(dialog, target.current); };
  }, []);

  // A header row only when there's something to put in it; otherwise the close button floats in the corner.
  const hasHeader = !!(header || title || description);
  const close = !hideClose && <Button variant="ghost" size="sm" icon="x" aria-label={closeLabel ?? t.close} disabled={preventClose} focusableWhenDisabled onClick={onClose} className={cx("modal__close", !hasHeader && "modal__close--floating")} />;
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
      onClose={(e) => {
        const dialog = e.currentTarget;
        if (dialog.open) return;
        // Browsers can force a close on a second Escape.
        if (open && preventClose) return show(dialog, modal);
        onClose();
      }}
      closedby={preventClose ? "none" : undefined}
      // For browsers without closedby. The target check leaves out the cancel of a file input inside.
      onCancel={(e) => { if (preventClose && e.target === e.currentTarget) e.preventDefault(); }}
      onClick={(e) => {
        if (dismissible && !preventClose && e.target === e.currentTarget) onClose();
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
