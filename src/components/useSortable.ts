"use client";

import { useEffect, useLayoutEffect, useRef, useState, type DragEvent, type KeyboardEvent, type PointerEvent } from "react";
import { useLabels } from "./Locale";
import { moveItem, rowsOf, targetIndex } from "./sortable";

export type UseSortableOptions = {
  /** Ids of the items, in their current order. */
  ids: string[];
  /** Direction the items flow in. Horizontal moves with Alt+Left / Alt+Right and follows the writing direction; vertical with Alt+Up / Alt+Down. */
  orientation: "horizontal" | "vertical";
  /** Receives the ids in their new order, and the one that moved. Leave undefined to turn reordering off. */
  onReorder?: (ids: string[], moved: string) => void;
  /** What to focus in an item after it moves by keyboard, when the control that had focus is gone. Defaults to the item itself. */
  focusTarget?: (item: HTMLElement) => HTMLElement | null | undefined;
};

/** Fields where Alt+Arrow already means something, and where pressing places the caret or drags a value. */
const EDITABLE = 'input:not([type="checkbox"], [type="radio"], [type="button"]), textarea, select, [contenteditable]:not([contenteditable="false"])';
const LONG_PRESS = 400;
const EDGE = 40; // dragging this close to an edge scrolls it

type Press = {
  id: string; name: string; pointer: number;
  /** Where it was pressed, and where the pointer is now. */
  startX: number; startY: number; x: number; y: number;
  /** From the item's corner to the pointer. */
  grabX: number; grabY: number;
  /** How far the item is moved from its place in the layout, in viewport px. */
  dx: number; dy: number;
  /** The order to go back to on Escape. */
  order: string[];
  active: boolean;
  item: HTMLElement | null;
  timer?: ReturnType<typeof setTimeout>;
  scroller?: ReturnType<typeof setInterval>;
  /** Removes every listener of this press. */
  stop: AbortController;
};

/** The click that follows a drag is not a click on what it was dropped on. */
function swallowClick(pointer: number) {
  const until = new AbortController();
  const options = { capture: true, signal: until.signal };
  window.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); }, options);
  // The click comes right after the release, if at all.
  const released = (e: globalThis.PointerEvent) => { if (e.pointerId === pointer) setTimeout(() => until.abort()); };
  window.addEventListener("pointerup", released, options);
  window.addEventListener("pointercancel", released, options);
}

/** Scrolls what the pointer is held near the edge of: the closest ancestor that still can, else the page. True if anything moved. */
function scrollAtEdge(list: HTMLElement, p: Press, axis: "x" | "y") {
  const vertical = axis === "y";
  const at = p[axis];
  const heading = at - (vertical ? p.startY : p.startX);
  const page = document.scrollingElement as HTMLElement | null;
  for (let el: HTMLElement | null = list, fixed = false; el; ) {
    const isPage = el === page;
    const style = getComputedStyle(el);
    if (isPage || /(auto|scroll)/.test(vertical ? style.overflowY : style.overflowX)) {
      const box = el.getBoundingClientRect();
      const start = isPage ? 0 : Math.max(0, vertical ? box.top : box.left);
      const size = vertical ? window.innerHeight : window.innerWidth;
      const end = isPage ? size : Math.min(size, vertical ? box.bottom : box.right);
      const by = at < start + EDGE ? -8 : at > end - EDGE ? 8 : 0;
      // Not from where it was picked up, only once the pointer heads for that edge.
      if (by && Math.sign(heading) === by / 8) {
        const before = vertical ? el.scrollTop : el.scrollLeft;
        el.scrollBy({ [vertical ? "top" : "left"]: by, behavior: "instant" });
        if ((vertical ? el.scrollTop : el.scrollLeft) !== before) return true;
      }
    }
    if (isPage) return false;
    // The page doesn't scroll under a dialog or anything else that stays put.
    fixed ||= style.position === "fixed";
    const parent: HTMLElement | null = el.parentElement;
    el = !parent || parent === document.body || parent === document.documentElement ? (fixed ? null : page) : fixed ? null : parent;
  }
  return false;
}

/**
 * Reordering by drag and by keyboard for a controlled list. Spread `containerProps` on the list and
 * `itemProps(id)` on each item, keyed by id. To drag from a grip instead, put only `data-id` on the item and spread
 * `handleProps(id)` on a button in it. Dragging works with mouse, pen and finger, and reorders live: crossing the
 * middle of another item moves the dragged one to its place. Alt+Arrow moves the item holding focus, which keeps it.
 * Render `announcement` in a visually hidden `aria-live="polite"` element beside the list.
 */
export function useSortable<T extends HTMLElement = HTMLElement>({ ids, orientation, onReorder, focusTarget }: UseSortableOptions) {
  const t = useLabels();
  const [dragging, setDragging] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const ref = useRef<T>(null);
  const refocus = useRef<{ id: string; control?: Element | null } | null>(null);
  const press = useRef<Press | null>(null);
  const touchTarget = useRef<HTMLElement | null>(null);
  const vertical = orientation === "vertical";
  // Listeners on window outlive the render that added them.
  const latest = useRef({ ids, onReorder, t });
  useLayoutEffect(() => {
    latest.current = { ids, onReorder, t };
  });

  /** The items' elements by id, without those of a sortable nested in one of them. */
  const elements = () => {
    const list = ref.current;
    const found = new Map<string, HTMLElement>();
    for (const el of list?.querySelectorAll<HTMLElement>("[data-id]") ?? []) {
      const outer = el.parentElement!.closest<HTMLElement>("[data-id]");
      if (!outer || outer === list || !list!.contains(outer)) found.set(el.dataset.id!, el);
    }
    return found;
  };
  const isRtl = (el: Element) => !vertical && getComputedStyle(el).direction === "rtl";

  useEffect(() => {
    if (refocus.current === null) return;
    const { id, control } = refocus.current;
    refocus.current = null;
    const item = elements().get(id);
    if (!item) return;
    ((control && item.contains(control) ? (control as HTMLElement) : focusTarget ? focusTarget(item) : item) as HTMLElement | null | undefined)?.focus();
    item.scrollIntoView({ block: "nearest", inline: "nearest" });
  });

  const moveTo = (from: number, to: number) => {
    const { ids, onReorder } = latest.current;
    if (!onReorder || from < 0 || to < 0 || to >= ids.length || from === to) return false;
    onReorder(moveItem(ids, from, to), ids[from]);
    return true;
  };
  const announce = (name: string, index: number) => setAnnouncement(latest.current.t.movedTo(name, index + 1, latest.current.ids.length));

  /** One keyboard or button step: announced, and focus stays where it was in the item. */
  const step = (id: string, delta: number, name = names.get(id) ?? id) => {
    const from = latest.current.ids.indexOf(id);
    if (press.current?.active || !moveTo(from, from + delta)) return false;
    const control = document.activeElement;
    if (elements().get(id)?.contains(control)) refocus.current = { id, control };
    announce(name, from + delta);
    return true;
  };

  /* ---- Dragging ---- */

  const end = () => {
    const p = press.current;
    if (!p) return;
    press.current = null;
    clearTimeout(p.timer);
    clearInterval(p.scroller);
    p.stop.abort();
    p.item?.style.removeProperty("translate");
    if (p.active) setDragging(null);
  };

  /** Moves the item under the pointer, whatever its place in the list is now, without leaving the list. */
  const follow = () => {
    const p = press.current;
    const list = ref.current;
    if (!p?.active || !list) return null;
    const all = elements();
    const shown = latest.current.ids.flatMap((id) => all.get(id) ?? []);
    const item = all.get(p.id);
    if (!item || !latest.current.ids.includes(p.id)) {
      end();
      return null;
    }
    if (p.item !== item) {
      p.item?.style.removeProperty("translate");
      p.dx = p.dy = 0;
      p.item = item;
    }
    // Where everything is without the item's own offset.
    const rects = shown.map((el) => {
      const r = el.getBoundingClientRect();
      const [dx, dy] = el === item ? [p.dx, p.dy] : [0, 0];
      return { left: r.left - dx, right: r.right - dx, top: r.top - dy, bottom: r.bottom - dy };
    });
    const from = shown.indexOf(item);
    const own = rects[from];
    const wraps = !vertical && rowsOf(rects).length > 1;
    const within = (at: number, min: number, max: number) => Math.max(min, Math.min(at, max));
    p.dx = vertical ? 0 : within(p.x - p.grabX, Math.min(...rects.map((r) => r.left)), Math.max(...rects.map((r) => r.right)) - (own.right - own.left)) - own.left;
    p.dy = vertical || wraps ? within(p.y - p.grabY, Math.min(...rects.map((r) => r.top)), Math.max(...rects.map((r) => r.bottom)) - (own.bottom - own.top)) - own.top : 0;
    const zoom = item.currentCSSZoom ?? 1; // lengths inside a zoomed element are scaled by it, rects are not
    item.style.translate = `${p.dx / zoom}px ${p.dy / zoom}px`;
    return { rects, from, wraps };
  };

  const track = () => {
    const p = press.current;
    const now = follow();
    if (!p || !now) return;
    const to = targetIndex(now.rects, p, now.from, orientation, isRtl(ref.current!));
    moveTo(now.from, to);
    return now.wraps;
  };

  // After a swap the item has a new place in the layout, and it stays under the pointer.
  useLayoutEffect(() => {
    if (!press.current) return;
    if (!onReorder || !ids.includes(press.current.id)) end();
    else follow();
  });

  const pickUp = () => {
    const p = press.current;
    const list = ref.current;
    const item = elements().get(p?.id ?? "");
    if (!p || !list || !item) return end();
    const r = item.getBoundingClientRect();
    Object.assign(p, { active: true, item, order: latest.current.ids, grabX: p.startX - r.left, grabY: p.startY - r.top });
    swallowClick(p.pointer);
    // The list stays in the DOM while its items move, so it can hold the pointer: over iframes, and past the window.
    try { list.setPointerCapture(p.pointer); } catch {} // the pointer may be gone by the time a long press ends
    window.addEventListener("scroll", () => track(), { capture: true, passive: true, signal: p.stop.signal });
    p.scroller = setInterval(() => {
      const wraps = track();
      if (press.current !== p) return;
      const moved = vertical ? scrollAtEdge(list, p, "y") : [scrollAtEdge(list, p, "x"), wraps && scrollAtEdge(list, p, "y")].some(Boolean);
      if (moved) track();
    }, 16);
    setDragging(p.id);
    track();
  };

  /** Escape, or the browser taking the gesture over: back to the order it started from. */
  const cancel = () => {
    const p = press.current;
    if (!p) return;
    end();
    const { ids, onReorder } = latest.current;
    if (!p.active) return;
    // Items added or removed in the meantime stay that way.
    const before = [...p.order.filter((id) => ids.includes(id)), ...ids.filter((id) => !p.order.includes(id))];
    if (before.some((id, i) => id !== ids[i])) onReorder?.(before, p.id);
  };

  const drop = () => {
    const p = press.current;
    if (!p) return;
    const index = latest.current.ids.indexOf(p.id);
    if (p.active && index !== p.order.indexOf(p.id)) announce(p.name, index);
    end();
  };

  const onPointerDown = (e: PointerEvent<HTMLElement>, id: string, name: string, whole: boolean) => {
    const target = e.target as HTMLElement;
    if (!onReorder || e.button !== 0 || !e.isPrimary || press.current) return;
    // Not from a popover that only belongs to the item in React, nor from a sortable nested inside it.
    if (!e.currentTarget.contains(target) || target.closest("[data-id]") !== e.currentTarget.closest("[data-id]")) return;
    if (whole && target.closest(EDITABLE)) return;
    const touch = e.pointerType === "touch";
    const stop = new AbortController();
    const p: Press = { id, name, pointer: e.pointerId, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, grabX: 0, grabY: 0, dx: 0, dy: 0, order: ids, active: false, item: null, stop };
    press.current = p;
    if (touch && whole) p.timer = setTimeout(pickUp, LONG_PRESS);

    // On window: reordering moves the item in the DOM, which would drop its pointer capture.
    const listen = <K extends keyof WindowEventMap>(type: K, listener: (e: WindowEventMap[K]) => void) => window.addEventListener(type, listener, { capture: true, signal: stop.signal });
    listen("pointermove", (ev) => {
      if (ev.pointerId !== p.pointer) return;
      if (!touch && !ev.buttons) return drop(); // released where the page couldn't see it
      p.x = ev.clientX;
      p.y = ev.clientY;
      if (p.active) return void track();
      const far = Math.hypot(p.x - p.startX, p.y - p.startY);
      if (touch && whole) {
        if (far >= 8) end(); // a scroll, not a long press
      } else if (far >= 4) pickUp();
    });
    listen("pointerup", (ev) => { if (ev.pointerId === p.pointer) drop(); });
    listen("pointercancel", (ev) => { if (ev.pointerId === p.pointer) cancel(); });
    listen("keydown", (ev) => {
      if (ev.key !== "Escape" || !p.active) return;
      // For the drag, not for a dialog around the list.
      ev.preventDefault();
      ev.stopPropagation();
      cancel();
    });
    // A mouse would select the text it passes over, and a long press the word under it.
    listen("selectstart", (ev) => ev.preventDefault());
    listen("contextmenu", (ev) => {
      if (!p.active) return end();
      ev.preventDefault();
      ev.stopPropagation();
    });
  };

  const [holdScroll] = useState(() => (e: TouchEvent) => { if (press.current?.active && e.cancelable) e.preventDefault(); });
  // Once a long press picked an item up, the finger moves it instead of scrolling. React's own touch listeners are
  // passive, and the browser wants to know before the touch starts, so this one is added by hand and stays.
  useEffect(() => {
    const el = onReorder ? ref.current : null;
    if (el === touchTarget.current) return;
    touchTarget.current?.removeEventListener("touchmove", holdScroll);
    el?.addEventListener("touchmove", holdScroll, { passive: false });
    touchTarget.current = el;
  });

  useEffect(() => () => {
    const p = press.current;
    press.current = null;
    clearTimeout(p?.timer);
    clearInterval(p?.scroller);
    p?.stop.abort();
  }, []);

  /* ---- Keyboard ---- */

  const [prev, next] = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  const onKeyDown = (e: KeyboardEvent<T>) => {
    if (!onReorder || !e.altKey || (e.key !== prev && e.key !== next)) return;
    const target = e.target as HTMLElement;
    const item = target.closest<HTMLElement>("[data-id]");
    const id = item?.dataset.id ?? "";
    if (!item || !ids.includes(id) || target.closest(EDITABLE)) return;
    e.preventDefault();
    step(id, (e.key === next) !== isRtl(item) ? 1 : -1);
  };

  // What itemProps and handleProps were told each item is called, for the keyboard and move().
  const names = new Map<string, string>();
  const shortcuts = onReorder ? `Alt+${prev} Alt+${next}` : undefined;

  return {
    /** Id of the item being dragged, for styling. It already follows the pointer. */
    dragging,
    /** What to read out after a move, e.g. "Moved Billing to position 2 of 5". Empty until the first one. */
    announcement,
    /** Spread on the element holding the items. */
    containerProps: { ref, onKeyDown },
    /** Spread on each item to drag it from anywhere, by pressing and holding on touch. `text` names it in announcements; defaults to the id. */
    itemProps: (id: string, text = id) => {
      names.set(id, text);
      return {
        "data-id": id,
        "aria-keyshortcuts": shortcuts,
        onPointerDown: onReorder && ((e: PointerEvent<HTMLElement>) => onPointerDown(e, id, text, true)),
        // Images and links inside would start the browser's own drag. Something made draggable on purpose still can.
        onDragStart: onReorder && ((e: DragEvent<HTMLElement>) => {
          if (!(e.target instanceof Element && e.target.closest('[draggable="true"]'))) e.preventDefault();
        }),
      };
    },
    /** Spread on a button inside an item to make it the grip. The item then only needs `data-id`. `text` as in itemProps. */
    handleProps: (id: string, text = id) => {
      names.set(id, text);
      return {
        "aria-keyshortcuts": shortcuts,
        onPointerDown: onReorder && ((e: PointerEvent<HTMLElement>) => onPointerDown(e, id, text, false)),
        // The page scrolls from everywhere but here.
        style: onReorder && { touchAction: "none" as const },
      };
    },
    /** Moves an item by a number of places, e.g. from a Move up button. False when there is no such place. */
    move: (id: string, delta: number) => step(id, delta),
    /** Focus an item after the next render, e.g. the neighbor of one being removed. */
    focusAfterRender: (id: string | null) => {
      refocus.current = id === null ? null : { id };
    },
  };
}
