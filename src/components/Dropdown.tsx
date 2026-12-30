"use client";

import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { cx } from "./cx";
import { Button, type ButtonProps } from "./Button";
import { Icon } from "./Icon";
import { List, type ListProps } from "./List";
import { navItems, navTarget } from "./keyboard";

const supportsAnchor = typeof CSS !== "undefined" && CSS.supports("anchor-name", "--a");

import { getPortalRoot } from "./portal";

/** Ids of the dropdowns enclosing this one, so a nested menu's portal counts as inside its parent. */
const ChainContext = createContext<string[]>([]);
const insideChain = (target: EventTarget | null, id: string) => {
  const el = target instanceof Element ? target.closest<HTMLElement>("[data-dropdown-chain]") : null;
  return !!el && el.dataset.dropdownChain!.split(" ").includes(id);
};

// Radio and checkbox items are menu items too.
const MENU_ITEM = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]';

/**
 * Keyboard handling inside an open menu, shared with ContextMenu: arrows, Home/End and typeahead move
 * focus between items, Escape closes and returns focus, Tab closes and lets focus move on from the
 * trigger. `onBack` handles ArrowLeft in a submenu.
 */
export function menuKeyDown(e: KeyboardEvent<HTMLElement>, close: () => void, onBack?: () => void) {
  if (e.key === "Escape" || (onBack && e.key === "ArrowLeft")) {
    e.preventDefault(); // also keeps a surrounding dialog open
    e.stopPropagation();
    if (e.key === "Escape") close();
    else onBack!();
    return;
  }
  // Not stopped: every menu of a nested chain closes, and the root returns focus to its trigger
  // before the browser moves focus on from it.
  if (e.key === "Tab") return close();
  const target = navTarget(e, navItems(e.currentTarget, MENU_ITEM), "vertical", true);
  if (!target) return;
  e.preventDefault();
  e.stopPropagation();
  target.focus();
}

/** Moving the pointer over an item focuses it, so pointer and keyboard share one highlight. */
export function focusHoveredItem(e: { target: EventTarget }) {
  const item = e.target instanceof Element ? e.target.closest<HTMLElement>(MENU_ITEM) : null;
  if (item && item !== document.activeElement && !item.matches(":disabled")) item.focus({ preventScroll: true });
}

/** Sets an object or function ref, and returns what clears it: the function's own cleanup when it has one. */
function attachRef<T>(ref: Ref<T> | undefined, el: T | null) {
  if (typeof ref !== "function") {
    if (ref) ref.current = el;
    return () => { if (ref) ref.current = null; };
  }
  const cleanup = ref(el);
  return () => { if (typeof cleanup === "function") cleanup(); else ref(null); };
}

/** Renders a custom trigger; a component so the trigger props (including the ref) arrive as props. */
function TriggerSlot({ render, props, open }: { render: NonNullable<DropdownProps["trigger"]>; props: DropdownTriggerProps; open: boolean }) {
  return <>{render(props, open)}</>;
}

export type DropdownTriggerProps = {
  ref: Ref<HTMLButtonElement>;
  id: string;
  style: CSSProperties;
  onClick: (e: MouseEvent) => void;
  onKeyDown: (e: KeyboardEvent) => void;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
};

export type DropdownProps = {
  /** Trigger button label. Omit for an icon-only trigger. */
  label?: ReactNode;
  icon?: ButtonProps["icon"];
  variant?: ButtonProps["variant"];
  color?: ButtonProps["color"];
  size?: ButtonProps["size"];
  /** Hide the chevron on the trigger. */
  hideChevron?: boolean;
  /** Which edge of the trigger the menu aligns to. */
  align?: "left" | "right";
  /** Where the menu opens: below the trigger, above it, or beside it (for nested menus). */
  side?: "bottom" | "top" | "right";
  /** Also open while hovering the trigger or the menu. */
  openOnHover?: boolean;
  /** Accessible label for icon-only triggers. */
  triggerLabel?: string;
  /** Render your own trigger (e.g. a ListItem) with the props spread onto it. */
  trigger?: (props: DropdownTriggerProps, open: boolean) => ReactNode;
  /** Points at the trigger button, the built-in one or your own `trigger`, e.g. to return focus to it. */
  triggerRef?: Ref<HTMLButtonElement>;
  /** Class for the wrapper around the trigger. */
  className?: string;
  /** Class for the portaled menu, which the wrapper's className does not reach. */
  menuClassName?: string;
  /** Size of the menu items; sm by default. Nested menus inherit it. */
  menuSize?: ListProps["size"];
  /** Controlled visibility, e.g. for a MenuBar that switches between menus. Leave undefined for uncontrolled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** ListItem, ListSection, ListDivider, ListHeading and nested Dropdown children. */
  children: ReactNode;
};

/**
 * Trigger plus a List rendered as a menu. The menu is portaled to the end of body, so it is never
 * clipped by overflow or sticky containers, and anchored to the trigger with CSS anchor positioning,
 * which flips it when there is no room. Browsers without anchor support fall back to a measured
 * position. Nest a Dropdown inside a menu, with a ListItem as its trigger and side="right", for a submenu.
 */
export function Dropdown({
  label,
  icon,
  variant,
  color,
  size,
  hideChevron,
  align = "left",
  side = "bottom",
  openOnHover,
  triggerLabel,
  trigger,
  triggerRef: ownTriggerRef,
  className,
  menuClassName,
  menuSize,
  open: openProp,
  onOpenChange,
  children,
}: DropdownProps) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    setOpenState(next);
    if (next !== open) onOpenChange?.(next);
  };
  const [pos, setPos] = useState<CSSProperties>();
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // What gets focus once the menu renders: the first or last item when opened from the keyboard,
  // the menu itself when opened with the pointer, so arrow keys work right away either way.
  const initialFocus = useRef<"first" | "last" | "menu" | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Sets both refs. Only changes with the prop, so a function ref that sets state can't loop.
  const setTrigger = useCallback((el: HTMLButtonElement | null) => {
    triggerRef.current = el;
    const detach = attachRef(ownTriggerRef, el);
    return () => {
      triggerRef.current = null;
      detach();
    };
  }, [ownTriggerRef]);
  // Nested menus are always placed by measurement: anchor positioning inside another fixed,
  // animated menu is not reliable across browsers.
  const measured = !supportsAnchor || side === "right";
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuId = useId();
  const triggerId = `${menuId}-trigger`;
  const anchorName = `--dropdown-${menuId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const parents = useContext(ChainContext);
  const chain = [...parents, menuId];
  const inside = (target: EventTarget | null) => (target instanceof Node && rootRef.current?.contains(target)) || insideChain(target, menuId);

  useLayoutEffect(() => {
    if (!open || !measured) return;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const gap = 4;
    if (side === "right") {
      const menu = menuRef.current?.getBoundingClientRect();
      const width = menu?.width ?? 0;
      const height = menu?.height ?? 0;
      const fitsRight = rect.right + gap + width <= window.innerWidth;
      const left = fitsRight ? rect.right + gap : Math.max(0, rect.left - gap - width);
      const top = Math.max(0, Math.min(rect.top, window.innerHeight - height - gap));
      setPos({ top, left });
    } else {
      const height = menuRef.current?.getBoundingClientRect().height ?? 0;
      const top = side === "top" ? Math.max(0, rect.top - gap - height) : rect.bottom + gap;
      setPos(align === "right" ? { top, right: window.innerWidth - rect.right } : { top, left: rect.left });
    }
  }, [open, align, side, measured]);

  const openWith = (focus: "first" | "last" | "menu") => {
    initialFocus.current = focus;
    setOpen(true);
  };
  /** Closes; focus returns to the trigger when it was inside the menu, so it is never lost. */
  const close = () => {
    const el = document.activeElement;
    if (!el || el === document.body || menuRef.current?.contains(el) || insideChain(el, menuId)) triggerRef.current?.focus({ preventScroll: true });
    setOpen(false);
  };

  useEffect(() => {
    if (!open || !initialFocus.current) return;
    const items = listRef.current ? navItems(listRef.current, MENU_ITEM) : [];
    const target = initialFocus.current === "first" ? items[0] : initialFocus.current === "last" ? items[items.length - 1] : listRef.current;
    initialFocus.current = null;
    (target ?? listRef.current)?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // Hover cards listen for this and close, so a menu never opens under one.
    document.dispatchEvent(new CustomEvent("uizg:dropdown-open"));
    const onPointerDown = (e: PointerEvent) => {
      if (!inside(e.target)) setOpen(false);
    };
    // Escape while focus is outside the menu (e.g. opened on hover). Inside, the menu handles it.
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setOpen(false);
    };
    const onScroll = (e: Event) => {
      // Scrolling inside a menu of this chain is fine, anything else moves the trigger away.
      if (!insideChain(e.target, menuId)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const hover = (next: boolean) => {
    if (!openOnHover) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => (next ? setOpen(true) : close()), next ? 120 : 200);
  };

  const triggerProps: DropdownTriggerProps = {
    ref: setTrigger,
    id: triggerId,
    style: { anchorName } as CSSProperties,
    onClick: (e) => {
      // A nested trigger lives inside the parent menu; toggling it must not close the parent.
      e.stopPropagation();
      if (open) return setOpen(false);
      // detail is 0 for clicks from Enter or Space.
      openWith(e.detail === 0 ? "first" : "menu");
    },
    onKeyDown: (e) => {
      const openKeys = side === "right" ? ["ArrowRight"] : ["ArrowDown", "ArrowUp"];
      if (!openKeys.includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      openWith(e.key === "ArrowUp" ? "last" : "first");
    },
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": open ? menuId : undefined,
  };

  // The menu lives in the portal but stays in this React subtree, so clicks still bubble to the
  // parent menu's handlers and the chain context reaches nested dropdowns.
  const menu = open && (
    <ChainContext.Provider value={chain}>
      <div
        ref={menuRef}
        data-dropdown-chain={chain.join(" ")}
        className={cx("dropdown__menu", align === "right" && "dropdown__menu--right", side === "right" && "dropdown__menu--side", side === "top" && "dropdown__menu--top", measured && "dropdown__menu--measured", menuClassName)}
        style={{ ...pos, ...(measured ? {} : { positionAnchor: anchorName }) } as CSSProperties}
        onPointerEnter={() => hover(true)}
        onPointerLeave={() => hover(false)}
        onPointerMove={focusHoveredItem}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest(".list__item")) close();
        }}
        onKeyDown={(e) => menuKeyDown(e, close, side === "right" ? close : undefined)}
      >
        <List role="menu" size={menuSize} id={menuId} ref={listRef} tabIndex={-1} aria-labelledby={triggerId} className="dropdown__list">
          {children}
        </List>
      </div>
    </ChainContext.Provider>
  );

  return (
    <div
      ref={rootRef}
      className={cx("dropdown", side === "right" && "dropdown--side", open && "dropdown--open", className)}
      onPointerEnter={() => hover(true)}
      onPointerLeave={() => hover(false)}
    >
      {trigger ? (
        <TriggerSlot render={trigger} props={triggerProps} open={open} />
      ) : (
        <Button {...triggerProps} variant={variant} color={color} size={size} icon={icon} aria-label={triggerLabel}>
          {label}
          {!hideChevron && <Icon name="chevronDown" className="dropdown__chevron" />}
        </Button>
      )}
      {menu && createPortal(menu, getPortalRoot())}
    </div>
  );
}
