"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { cx } from "./cx";
import { Button, type ButtonProps } from "./Button";
import { getPortalRoot } from "./portal";

const supportsAnchor = typeof CSS !== "undefined" && CSS.supports("anchor-name", "--a");
// Tabbable only: roving-tabindex items (a calendar's days, a tree's rows) are reached with arrows, not Tab.
const FOCUSABLE = ':is(button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]):not([tabindex="-1"])';

/** Renders a custom trigger; a component so the trigger props (including the ref) arrive as props. */
function TriggerSlot({ render, props, open }: { render: NonNullable<PopoverProps["trigger"]>; props: PopoverTriggerProps; open: boolean }) {
  return <>{render(props, open)}</>;
}

/** Calls a content function as a component, so close (which reads refs) is only used in handlers. */
function ContentSlot({ content, close }: { content: PopoverProps["content"]; close: () => void }) {
  return <>{typeof content === "function" ? content(close) : content}</>;
}

export type PopoverTriggerProps = {
  ref: Ref<HTMLButtonElement>;
  id: string;
  style: CSSProperties;
  onClick: (e: MouseEvent) => void;
  "aria-haspopup": "dialog";
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
};

export type PopoverProps = {
  /** Panel content. A function receives close, e.g. for a Save button. */
  content: ReactNode | ((close: () => void) => ReactNode);
  side?: "bottom" | "top";
  align?: "start" | "center" | "end";
  /** Panel width; a number is pixels. Defaults to the content width, up to --popover-max-width. */
  width?: number | string;
  /** Controlled visibility. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Trigger button label. Omit for an icon-only trigger. */
  label?: ReactNode;
  icon?: ButtonProps["icon"];
  variant?: ButtonProps["variant"];
  color?: ButtonProps["color"];
  size?: ButtonProps["size"];
  /** Accessible label for icon-only triggers. */
  triggerLabel?: string;
  /** Render your own trigger with the props spread onto it. */
  trigger?: (props: PopoverTriggerProps, open: boolean) => ReactNode;
  /** Class for the wrapper around the trigger. */
  className?: string;
  /** Class for the portaled panel, which the wrapper's className does not reach. */
  panelClassName?: string;
  /** Accessible name for the panel. Without it the panel is named by the trigger. */
  panelLabel?: string;
};

/**
 * A floating panel with any content (forms, filters, pickers) that opens on click. Like Dropdown it
 * is portaled and anchored to the trigger, flipping when there is no room. Focus moves into the panel
 * on open; Escape, a click outside or tabbing out of it closes it and focus goes back to the trigger.
 * Menus opened from inside the panel count as inside, so picking from them keeps it open.
 */
export function Popover({ content, side = "bottom", align = "start", width, open: openProp, onOpenChange, label, icon, variant, color, size, triggerLabel, trigger, className, panelClassName, panelLabel }: PopoverProps) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const [pos, setPos] = useState<CSSProperties>();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Set by React's pointerdown on the panel, which also bubbles up from menus portaled out of it.
  const pressedInside = useRef(false);
  const id = useId();
  const triggerId = `${id}-trigger`;
  const anchorName = `--popover-${id.replace(/[^a-zA-Z0-9]/g, "")}`;

  // The click-outside listener lives as long as the panel is open; it reads the current callback, not the one from when it opened.
  const onOpenChangeRef = useRef(onOpenChange);
  useLayoutEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  });
  const setOpen = (v: boolean) => {
    setOpenState(v);
    onOpenChangeRef.current?.(v);
  };
  /** Closes; focus returns to the trigger when it was inside the panel, so it is never lost. */
  const close = () => {
    const el = document.activeElement;
    if (!el || el === document.body || panelRef.current?.contains(el)) triggerRef.current?.focus({ preventScroll: true });
    setOpen(false);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    (panel?.querySelector<HTMLElement>(FOCUSABLE) ?? panel)?.focus({ preventScroll: true });
    if (supportsAnchor) return;
    const rect = triggerRef.current?.getBoundingClientRect();
    const box = panel?.getBoundingClientRect();
    if (!rect || !box) return;
    const gap = 4;
    const top = side === "top" ? Math.max(0, rect.top - gap - box.height) : rect.bottom + gap;
    const left = align === "start" ? rect.left : align === "end" ? rect.right - box.width : rect.left + rect.width / 2 - box.width / 2;
    setPos({ top, left: Math.max(0, Math.min(left, window.innerWidth - box.width)) });
  }, [open, side, align]);

  useEffect(() => {
    if (!open) return;
    // React's handlers run before this document listener, so pressedInside is already set.
    const onPointerDown = (e: PointerEvent) => {
      const inside = pressedInside.current || triggerRef.current?.contains(e.target as Node);
      pressedInside.current = false;
      if (!inside) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault(); // also keeps a surrounding dialog open
      e.stopPropagation();
      return close();
    }
    if (e.key !== "Tab") return;
    // The panel sits at the end of body, so tabbing past its ends returns to the trigger instead.
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    const first = items[0];
    const last = items[items.length - 1];
    const leaving = !items.length || (e.shiftKey ? document.activeElement === first : document.activeElement === last);
    if (!leaving) return;
    // Forward: focus the trigger and let the browser move on from it. Backward: stop on the trigger.
    if (e.shiftKey) e.preventDefault();
    close();
  };

  const triggerProps: PopoverTriggerProps = {
    ref: triggerRef,
    id: triggerId,
    style: { anchorName } as CSSProperties,
    onClick: () => setOpen(!open),
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-controls": open ? id : undefined,
  };

  const panel = open && (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-label={panelLabel}
      aria-labelledby={panelLabel ? undefined : triggerId}
      tabIndex={-1}
      className={cx("popover__panel", `popover__panel--${side}`, `popover__panel--${align}`, panelClassName)}
      style={{ ...(supportsAnchor ? { positionAnchor: anchorName } : pos), ...(width !== undefined ? { width } : {}) } as CSSProperties}
      onPointerDown={() => (pressedInside.current = true)}
      onKeyDown={onKeyDown}
    >
      <ContentSlot content={content} close={close} />
    </div>
  );

  return (
    <div className={cx("popover", open && "popover--open", className)}>
      {trigger ? (
        <TriggerSlot render={trigger} props={triggerProps} open={open} />
      ) : (
        <Button {...triggerProps} variant={variant} color={color} size={size} icon={icon} aria-label={triggerLabel}>
          {label}
        </Button>
      )}
      {panel && createPortal(panel, getPortalRoot())}
    </div>
  );
}
