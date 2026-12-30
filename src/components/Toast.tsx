"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { titleSeparator } from "./announce";
import { cx } from "./cx";
import { Button } from "./Button";
import { Icon, type IconType } from "./Icon";
import { useLabels } from "./Locale";
import { TextPair } from "./TextPair";
import { useAboveDialogs } from "./useAboveDialogs";

export type ToastMode = "temporary" | "permanent" | "urgent";
export type ToastColor = "default" | "primary" | "success" | "warning" | "danger";

export type ToastOptions = {
  title?: ReactNode;
  description?: ReactNode;
  color?: ToastColor;
  icon?: IconType | null;
  /** temporary: leaves on its own. permanent: stays until dismissed. urgent: stays and is never stacked. */
  mode?: ToastMode;
  /** Milliseconds before a temporary toast leaves. */
  duration?: number;
  /** Shows a close button in the top-right corner on hover. */
  dismissible?: boolean;
  /** Buttons rendered under the text in the default body. */
  actions?: (dismiss: () => void) => ReactNode;
  /** Replaces the default body entirely. The frame and close button remain. */
  content?: (dismiss: () => void) => ReactNode;
};

export type ToastData = ToastOptions & { id: string; leaving?: boolean };

/* ---- Store: lives outside React so any module can call toast() ---- */
let toasts: ToastData[] = [];
const listeners = new Set<() => void>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
let paused = false;
let seq = 0;

const emit = () => listeners.forEach((l) => l());
const set = (next: ToastData[]) => {
  toasts = next;
  emit();
};

function remove(id: string) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  set(toasts.filter((t) => t.id !== id));
}

function scheduleLeave(id: string, ms: number) {
  clearTimeout(timers.get(id));
  timers.set(
    id,
    setTimeout(() => {
      // Hovering the stack pauses departures; try again shortly.
      if (paused) return scheduleLeave(id, 800);
      dismiss(id);
    }, ms),
  );
}

/** Starts the exit animation, then removes the toast. */
export function dismiss(id: string) {
  const t = toasts.find((x) => x.id === id);
  if (!t || t.leaving) return;
  clearTimeout(timers.get(id));
  set(toasts.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
  // Wait out the toast-out animation, whose length is a token.
  const exitMs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ease-out-duration")) || 0;
  timers.set(id, setTimeout(() => remove(id), exitMs));
}

/** Shows a toast from anywhere. Returns its id. */
export function toast(options: ToastOptions | string): string {
  const opts = typeof options === "string" ? { title: options } : options;
  const id = `toast-${++seq}`;
  const mode = opts.mode ?? "temporary";
  set([...toasts, { dismissible: true, ...opts, id, mode }]);
  if (mode === "temporary") scheduleLeave(id, opts.duration ?? 5000);
  return id;
}
toast.dismiss = dismiss;
toast.clear = () => toasts.forEach((t) => dismiss(t.id));

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getSnapshot = () => toasts;
const empty: ToastData[] = [];
const getServerSnapshot = () => empty;

/* ---- Toaster ---- */
export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

const defaultIcon: Record<ToastColor, IconType> = { default: "info", primary: "info", success: "checkCircle", warning: "alertTriangle", danger: "xCircle" };

const isUrgent = (t: ToastData) => t.mode === "urgent" || t.color === "danger";
/** Toasts with a title or description are read out by the Toaster's announcer; others announce themselves. */
const announcedByToaster = (t: ToastData) => !!(t.title || t.description);

/** When each toast's element appeared, so moving it in the DOM doesn't play its entrance again. */
const born = new WeakMap<Element, number>();

function ToastItem({ t, index, style, itemRef }: { t: ToastData; index: number; style?: CSSProperties; itemRef?: (el: HTMLDivElement | null) => void }) {
  const labels = useLabels();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (ref.current) born.set(ref.current, performance.now());
  }, []);
  const close = () => dismiss(t.id);
  const color = t.color ?? "default";
  const iconName = t.icon === null ? null : (t.icon ?? defaultIcon[color]);
  return (
    <div
      ref={(el) => {
        ref.current = el;
        itemRef?.(el);
      }}
      role={announcedByToaster(t) ? undefined : isUrgent(t) ? "alert" : "status"}
      className={cx("toast", `toast--${color}`, `toast--${t.mode}`, t.leaving && "toast--leaving", index > 0 && "toast--behind")}
      style={{ "--i": index, ...style } as CSSProperties}
    >
      {t.content ? (
        t.content(close)
      ) : (
        <div className="toast__body">
          {iconName && <Icon name={iconName} className="toast__icon" />}
          <div className="toast__text">
            <TextPair title={t.title} description={t.description} />
            {t.actions && <div className="toast__actions">{t.actions(close)}</div>}
          </div>
        </div>
      )}
      {t.dismissible && <Button size="sm" variant="ghost" icon="x" aria-label={labels.dismiss} className="toast__dismiss" onClick={close} />}
    </div>
  );
}

function Announcement({ t }: { t: ToastData }) {
  return (
    <span>
      {t.title}
      {t.title && t.description ? titleSeparator(t.title) : null}
      {t.description}
    </span>
  );
}

const GAP = 8;
const PEEK = 8;
const MAX_PEEK = 2;
/** How long a live region has to be in place before a text in it is sure to be read out. */
const SETTLE = 100;

/** Moves the toasts to another place in the DOM as if nothing happened: animations go on from where they were, and nothing is announced again. */
function moveToasts(host: HTMLElement, move: () => void) {
  const animation = (el: Element, name: string) => el.getAnimations().find((a) => a instanceof CSSAnimation && a.animationName === name);
  const items = [...host.querySelectorAll(".toast")].map((el) => ({ el, leaving: animation(el, "toast-out")?.currentTime }));
  for (const { el } of items) if (performance.now() - (born.get(el) ?? 0) > SETTLE) el.removeAttribute("role"); // a toast that announces itself, and has
  move();
  for (const { el, leaving } of items) {
    const entrance = animation(el, "toast-in");
    if (entrance) entrance.currentTime = performance.now() - (born.get(el) ?? 0);
    const exit = animation(el, "toast-out");
    if (exit && leaving != null) exit.currentTime = leaving;
    else exit?.finish();
  }
}

/**
 * Mount once. Renders the toasts in the chosen corner: a stack that spreads into a list on hover or
 * focus. The stack is a "Notifications" landmark: F6 moves focus into it and F6 again returns focus
 * to where it was. New toasts are announced politely, urgent and danger ones assertively, through
 * live regions that exist before the toast arrives so every screen reader picks them up. While a modal
 * dialog is open the toasts move into it, which keeps them on top, clickable and announced.
 */
export function Toaster({ position = "bottom-right", className }: { position?: ToastPosition; className?: string }) {
  const labels = useLabels();
  const all = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [expanded, setExpanded] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [announcement, setAnnouncement] = useState<ToastData | null>(null);
  const lastAnnounced = useRef(seq);

  // Announce each new toast once; leaving toasts never re-announce older ones.
  useEffect(() => {
    const fresh = all.filter((t) => Number(t.id.slice(6)) > lastAnnounced.current && announcedByToaster(t));
    if (!fresh.length) return;
    lastAnnounced.current = Math.max(...all.map((t) => Number(t.id.slice(6))));
    // Not yet: a dialog that opens or closes at the same moment moves the live regions, and they have to settle first.
    setTimeout(() => setAnnouncement(fresh[fresh.length - 1]), SETTLE);
  }, [all]);
  useEffect(() => {
    if (!announcement) return;
    const clear = setTimeout(() => setAnnouncement(null), 5000);
    return () => clearTimeout(clear);
  }, [announcement]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "F6") return;
      const root = rootRef.current;
      if (!root) return;
      if (root.contains(document.activeElement)) {
        e.preventDefault();
        returnFocus.current?.focus();
        returnFocus.current = null;
      } else if (toasts.length) {
        e.preventDefault();
        returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        root.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const [layout, setLayout] = useState<{ offsets: Record<string, number>; heights: Record<string, number>; height: number }>({ offsets: {}, heights: {}, height: 0 });
  const itemRefs = useRef(new Map<string, HTMLDivElement>());
  useEffect(() => () => { paused = false; }, []);

  const top = position.startsWith("top");
  const urgent = all.filter((t) => t.mode === "urgent");
  const stack = all.filter((t) => t.mode !== "urgent");
  // Age 0 is the newest toast.
  const age = (t: ToastData) => stack.length - 1 - stack.indexOf(t);

  // Stack geometry from measured heights. Collapsed: everything sits on the newest, older ones
  // peeking out behind. Expanded: each toast is offset by the heights of the newer ones plus gaps.
  useLayoutEffect(() => {
    const offsets: Record<string, number> = {};
    const heights: Record<string, number> = {};
    let height = 0;
    const byAge = [...stack].sort((a, b) => age(a) - age(b));
    // Natural content height, independent of any height currently forced on the element.
    const natural = (el: HTMLDivElement | undefined) => (el ? el.scrollHeight + (el.offsetHeight - el.clientHeight) : 0);
    const front = natural(itemRefs.current.get(byAge[0]?.id));
    let run = 0;
    byAge.forEach((t, i) => {
      const h = natural(itemRefs.current.get(t.id));
      if (expanded) {
        heights[t.id] = h;
        offsets[t.id] = run;
        run += h + GAP;
        height = run - GAP;
      } else {
        // Behind the front toast, every toast takes the front one's height so nothing peeks out unevenly.
        heights[t.id] = i === 0 ? h : front;
        offsets[t.id] = Math.min(i, MAX_PEEK) * PEEK;
        if (i === 0) height = h;
      }
    });
    if (!expanded) height += Math.min(Math.max(stack.length - 1, 0), MAX_PEEK) * PEEK;
    setLayout({ offsets, heights, height });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, all]);

  const open = () => { setExpanded(true); paused = true; };
  const close = () => { setExpanded(false); paused = false; };

  // A dialog opened from a toast gives focus back while the toast is still inside it, hidden. So it is kept here.
  const openedDialog = useRef<HTMLElement | null>(null);
  const { slotRef, host } = useAboveDialogs((host, move) => {
    const active = document.activeElement as HTMLElement | null;
    const focused = host.contains(active) ? active : null;
    moveToasts(host, move);
    setAnnouncement(null); // it was read out where it was
    const lost = !document.activeElement || document.activeElement === document.body || !document.activeElement.checkVisibility();
    const back = focused ?? openedDialog.current;
    if (lost && back && host.contains(back)) {
      openedDialog.current = null;
      back.focus({ preventScroll: true });
    }
    // The move ends hover and focus without an event.
    if (!host.contains(document.activeElement) && !host.matches(":hover")) close();
  });

  const dismissAll = () => stack.forEach((t) => dismiss(t.id));

  const dismissAllButton = stack.length > 1 && (
    <div className={cx("toaster__bar", expanded && "toaster__bar--visible")}>
      <Button size="sm" icon="x" onClick={dismissAll}>{labels.dismissAll}</Button>
    </div>
  );

  const toaster = (
    <div
      ref={rootRef}
      role="region"
      aria-label={labels.notifications}
      tabIndex={-1}
      className={cx("toaster", `toaster--${position}`, expanded && "toaster--expanded", className)}
      onPointerEnter={open}
      onPointerLeave={close}
      onFocus={open}
      onBlur={(e) => {
        const to = e.relatedTarget as Element | null;
        if (e.currentTarget.contains(to)) return;
        openedDialog.current = to?.closest("dialog:modal") && !to.closest("dialog:modal")!.contains(e.currentTarget) ? e.target : null;
        close();
      }}
    >
      <div className="visually-hidden" aria-live="polite" aria-atomic>
        {announcement && !isUrgent(announcement) && <Announcement key={announcement.id} t={announcement} />}
      </div>
      <div className="visually-hidden" aria-live="assertive" aria-atomic>
        {announcement && isUrgent(announcement) && <Announcement key={announcement.id} t={announcement} />}
      </div>
      {top && urgent.map((t) => <ToastItem key={t.id} t={t} index={0} />)}
      {stack.length > 0 && (
        <>
          {dismissAllButton}
          <div className="toaster__stack">
            <div className="toaster__rail" style={{ height: layout.height }}>
              {stack.map((t) => (
                <ToastItem
                  key={t.id}
                  t={t}
                  index={age(t)}
                  itemRef={(el) => { if (el) itemRefs.current.set(t.id, el); else itemRefs.current.delete(t.id); }}
                  style={{ "--offset": `${layout.offsets[t.id] ?? 0}px`, height: layout.heights[t.id] } as CSSProperties}
                />
              ))}
            </div>
          </div>
        </>
      )}
      {!top && urgent.map((t) => <ToastItem key={t.id} t={t} index={0} />)}
    </div>
  );
  return <div ref={slotRef} className="toaster-slot">{host && createPortal(toaster, host)}</div>;
}
