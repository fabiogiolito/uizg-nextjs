import type { KeyboardEvent } from "react";

/** Enabled items matching `selector` inside `root`, in DOM order. */
export function navItems(root: HTMLElement, selector: string) {
  return Array.from(root.querySelectorAll<HTMLElement>(selector)).filter((el) => !el.matches(':disabled, [aria-disabled="true"]'));
}

let typed = "";
let typedTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Arrow keys, Home/End and (optionally) typeahead for composite widgets: menus, tabs, radio groups,
 * toolbars. Returns the item to move to, or null when the key is not a navigation key. Wraps at the
 * ends, and horizontal arrows follow the writing direction.
 */
export function navTarget(
  e: KeyboardEvent,
  items: HTMLElement[],
  orientation: "vertical" | "horizontal" | "both",
  typeahead = false,
): HTMLElement | null {
  if (!items.length || e.altKey || e.ctrlKey || e.metaKey) return null;
  const current = items.indexOf(document.activeElement as HTMLElement);
  const rtl = getComputedStyle(items[0]).direction === "rtl";
  const next = rtl ? "ArrowLeft" : "ArrowRight";
  const prev = rtl ? "ArrowRight" : "ArrowLeft";
  const h = orientation !== "vertical";
  const v = orientation !== "horizontal";
  const step = (d: number) => items[(current + d + items.length) % items.length];
  if ((v && e.key === "ArrowDown") || (h && e.key === next)) return current < 0 ? items[0] : step(1);
  if ((v && e.key === "ArrowUp") || (h && e.key === prev)) return current < 0 ? items[items.length - 1] : step(-1);
  if (e.key === "Home") return items[0];
  if (e.key === "End") return items[items.length - 1];
  // A space only counts while a search is being typed; otherwise it activates the item.
  if (typeahead && e.key.length === 1 && (e.key !== " " || typed)) {
    clearTimeout(typedTimer);
    typedTimer = setTimeout(() => (typed = ""), 500);
    typed += e.key.toLowerCase();
    // Repeating one letter cycles through the items starting with it.
    const query = typed.split("").every((c) => c === typed[0]) ? typed[0] : typed;
    const start = query.length === 1 ? current + 1 : Math.max(current, 0);
    const ordered = [...items.slice(start), ...items.slice(0, start)];
    // No match keeps focus where it is, and the key is still consumed.
    return ordered.find((el) => el.textContent?.trim().toLowerCase().startsWith(query)) ?? items[current] ?? null;
  }
  return null;
}
