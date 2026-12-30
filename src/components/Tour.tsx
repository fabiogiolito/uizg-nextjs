"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref, type RefObject } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { useLabels } from "./Locale";
import { Text } from "./Text";
import { TextPair } from "./TextPair";

const supportsAnchor = typeof CSS !== "undefined" && CSS.supports("anchor-name", "--a");

export type TourStep = {
  /** What the step points at: a CSS selector or a ref. When it is not on the page the panel shows centered. */
  target: string | RefObject<HTMLElement | null>;
  title: ReactNode;
  description?: ReactNode;
  /** Side of the target the panel sits on; it moves to another side when there is no room. */
  placement?: "top" | "bottom" | "left" | "right";
};

export type TourProps = {
  steps: TourStep[];
  open: boolean;
  /** Called by Done, Skip and Escape. */
  onClose: () => void;
  /** Called with the index of the step moved to. */
  onStepChange?: (index: number) => void;
};

/**
 * Walks through parts of the page one at a time: each step dims everything but its target and anchors a
 * panel to it. Left and Right move between steps, Escape closes. A native modal dialog, so the page behind
 * is inert and focus goes back to where it was on close. Opening always starts at the first step.
 */
export function Tour({ open, ...props }: TourProps) {
  return open && props.steps.length ? <TourDialog {...props} /> : null;
}

/** The element a step points at, if it is on the page and rendered. */
function resolve(target: TourStep["target"]) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target.current;
  return el?.getClientRects().length ? el : null;
}

function TourDialog({ steps, onClose, onStepChange }: Omit<TourProps, "open">) {
  const [current, setCurrent] = useState(0);
  const index = Math.min(current, steps.length - 1);
  const { target, title, description, placement = "bottom" } = steps[index];
  const id = useId();
  const anchorName = `--tour-${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    // showModal focuses the first button, which is Skip.
    nextRef.current?.focus({ preventScroll: true });
    // Closing before React removes the dialog is what gives focus back.
    return () => dialog?.close();
  }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const spotlight = spotlightRef.current!;
    // Next stays mounted through every step; Back and Skip come and go, and may have had focus.
    if (!dialog.contains(document.activeElement) || document.activeElement === dialog) nextRef.current?.focus({ preventScroll: true });

    const el = resolve(target);
    dialog.classList.toggle("tour--no-target", !el);
    if (!el) return;

    const style = getComputedStyle(el);
    spotlight.style.borderRadius = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius]
      .map((r) => `calc(${r.match(/^[\d.]+(px|%)/)?.[0] ?? "0px"} + var(--tour-gap))`)
      .join(" ");

    const rect = el.getBoundingClientRect();
    const visible = rect.top >= 0 && rect.left >= 0 && rect.bottom <= window.innerHeight && rect.right <= window.innerWidth;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // "nearest" still reveals a target clipped by a scrolling container, without moving one that is in view.
    el.scrollIntoView({ block: visible ? "nearest" : "center", inline: "nearest", behavior: reduced ? "auto" : "smooth" });

    if (supportsAnchor) {
      // The target may already be an anchor, e.g. a Popover's trigger, so the name is added to its own.
      const inline = el.style.getPropertyValue("anchor-name");
      const names = style.getPropertyValue("anchor-name");
      el.style.setProperty("anchor-name", names && names !== "none" ? `${names}, ${anchorName}` : anchorName);
      return () => el.style.setProperty("anchor-name", inline);
    }
    // Without anchor positioning the cutout follows the measured target and the panel docks to the far edge of the window.
    const place = () => {
      const r = el.getBoundingClientRect();
      Object.entries({ top: r.top, left: r.left, width: r.width, height: r.height }).forEach(([k, v]) => dialog.style.setProperty(`--tour-target-${k}`, `${v}px`));
      dialog.classList.toggle("tour--dock-top", r.top + r.height / 2 > window.innerHeight / 2);
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [target, anchorName]);

  const go = (to: number) => {
    if (to < 0 || to >= steps.length) return;
    setCurrent(to);
    onStepChange?.(to);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if ((e.target as HTMLElement).closest("input, textarea, select")) return;
    e.preventDefault();
    const forward = getComputedStyle(e.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    go(index + (e.key === forward ? 1 : -1));
  };

  const anchored = (supportsAnchor ? { positionAnchor: anchorName } : undefined) as CSSProperties | undefined;
  return (
    <dialog
      ref={dialogRef}
      className="tour"
      // Clicking the dimmed page keeps focus in the dialog, so the arrow keys go on working.
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      // Escape. A late event from an earlier close is ignored when the dialog is open again.
      onClose={(e) => { if (!e.currentTarget.open) onClose(); }}
      onKeyDown={onKeyDown}
    >
      <div ref={spotlightRef} className="tour__spotlight" style={anchored} />
      <TourPanel
        className={`tour__panel--${placement}`}
        style={anchored}
        id={id}
        title={title}
        description={description}
        index={index}
        count={steps.length}
        nextRef={nextRef}
        onBack={() => go(index - 1)}
        onNext={() => (index === steps.length - 1 ? onClose() : go(index + 1))}
        onSkip={onClose}
      />
    </dialog>
  );
}

/** The panel of one step. Exported for the docs, which show it without the dialog; not in the package index. */
export function TourPanel({ id, title, description, index, count, nextRef, onBack, onNext, onSkip, className, style }: {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  index: number;
  count: number;
  nextRef?: Ref<HTMLButtonElement>;
  onBack?: () => void;
  onNext?: () => void;
  onSkip?: () => void;
  className?: string;
  style?: CSSProperties;
}) {
  const t = useLabels();
  const last = index === count - 1;
  return (
    <div className={cx("popover__panel tour__panel", className)} style={style}>
      {/* Focus stays on Next between steps, so the new text is announced from here. */}
      <div aria-live="polite" aria-atomic>
        <TextPair titleAs="h2" title={title} description={description} titleId={id && `${id}-title`} descriptionId={id && `${id}-description`} />
      </div>
      <div className="tour__footer">
        <Text as="span" size="sm" tone="subtle" numeric className="tour__count">{t.countOf(index + 1, count)}</Text>
        {!last && <Button size="sm" variant="ghost" onClick={onSkip}>{t.skip}</Button>}
        {index > 0 && <Button size="sm" onClick={onBack}>{t.back}</Button>}
        <Button ref={nextRef} size="sm" variant="fill" color="primary" onClick={onNext}>{last ? t.done : t.next}</Button>
      </div>
    </div>
  );
}
