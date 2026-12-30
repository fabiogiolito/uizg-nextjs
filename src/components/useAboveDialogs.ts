"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useHydrated } from "./Calendar";

/** Modal dialogs in the order they opened, the last on top. `opened` are those the browser just reported, in order. */
function stackOf(stack: HTMLDialogElement[], opened: HTMLDialogElement[], host: HTMLElement) {
  // Not a dialog opened from inside the host, which can't move into its own content.
  const modal = [...document.querySelectorAll<HTMLDialogElement>("dialog:modal")].filter((d) => !host.contains(d));
  const known = stack.filter((d) => modal.includes(d) && !opened.includes(d));
  const fresh = [...new Set(opened)].filter((d) => modal.includes(d));
  // Open before anyone was watching, so their order is unknown: the one holding focus is most likely on top.
  const rest = modal.filter((d) => !known.includes(d) && !fresh.includes(d)).sort((a, b) => Number(a.contains(document.activeElement)) - Number(b.contains(document.activeElement)));
  return [...known, ...rest, ...fresh];
}

/**
 * An element to portal into that stays above every modal dialog. Those are in the browser's top layer, over any
 * z-index, and make everything outside them inert, so the host moves into the topmost dialog and becomes a popover
 * there. Without a dialog it sits in the element `slotRef` is on. It is always the same element, so what is in it
 * keeps its state. `onMove` is called with a function that does the move.
 */
export function useAboveDialogs(onMove: (host: HTMLElement, move: () => void) => void) {
  const hydrated = useHydrated();
  const slotRef = useRef<HTMLDivElement>(null);
  const [host] = useState(() => {
    if (typeof document === "undefined") return null;
    const el = document.createElement("div");
    el.className = "toaster-host";
    return el;
  });
  const latest = useRef(onMove);
  useLayoutEffect(() => {
    latest.current = onMove;
  });

  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!host || !slot) return;
    slot.append(host);
    let stack: HTMLDialogElement[] = [];
    const update = (opened: HTMLDialogElement[] = []) => {
      stack = stackOf(stack, opened, host);
      const dialog = stack[stack.length - 1];
      const parent = dialog ?? slot;
      // Same place, still showing. A dialog closed and opened again hides the popovers in it.
      if (host.parentElement === parent && (!dialog || !opened.includes(dialog))) return;
      latest.current(host, () => {
        parent.append(host);
        host.removeAttribute("popover");
        if (!dialog || !host.showPopover) return;
        host.setAttribute("popover", "manual");
        host.showPopover();
      });
    };
    update();
    const observer = new MutationObserver((records) => {
      update(records.flatMap((r) => (r.type === "attributes" && r.target instanceof HTMLDialogElement ? r.target : [...r.addedNodes].flatMap((n) => (n instanceof HTMLDialogElement ? n : n instanceof Element ? [...n.querySelectorAll("dialog")] : [])))));
    });
    observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    return () => {
      observer.disconnect();
      host.remove();
    };
  }, [host]);

  return { slotRef, host: hydrated ? host : null };
}
