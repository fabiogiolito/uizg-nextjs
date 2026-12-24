"use client";

import { Children, createContext, useContext, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Reveal } from "./Collapsible";
import { cx } from "./cx";
import { Button } from "./Button";
import { Divider } from "./Divider";
import { Icon, type IconType } from "./Icon";
import { navItems, navTarget } from "./keyboard";
import { Text } from "./Text";
import { TextPair } from "./TextPair";

/** The role of the enclosing List, so items take the matching role: menuitem in a menu, option in a listbox. */
const ListRoleContext = createContext<ListProps["role"]>(undefined);
/** Item size of the enclosing List; items are Buttons of this size. */
const ListSizeContext = createContext<ListProps["size"]>("sm");

export type ListProps = Omit<HTMLAttributes<HTMLDivElement>, "role"> & {
  /** Draw a border and raised background around the list. */
  bordered?: boolean;
  /** Size of every item, as Button sizes. Defaults to the enclosing List's size (so submenus match), else sm. */
  size?: "sm" | "md" | "lg";
  /** menu and listbox make the items menuitems or options, reached with arrow keys instead of Tab. */
  role?: "menu" | "listbox";
  /**
   * One Tab stop for the whole list: arrows, Home/End and typeahead move between items. Off by default,
   * since menus, listboxes and pickers that render a List handle their own keys.
   */
  navigable?: boolean;
  /** Pull the list outward so item content lines up with the text around it; hover and selected backgrounds extend into the margin. */
  bleed?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
};

const ITEM = ".list__item";
/** Items a navigable list can move to: enabled and not inside a closed (inert) branch. */
const reachable = (root: HTMLElement) => navItems(root, ITEM).filter((el) => !el.closest("[inert]"));

/** Vertical list of ghost-button items. Used standalone or inside a Dropdown. */
export function List({ bordered, bleed, size, role, navigable, className, children, onKeyDown, onFocus, ref, ...rest }: ListProps) {
  const inherited = useContext(ListSizeContext);
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current!, []);
  const last = useRef<HTMLElement | null>(null);
  // Roving tabindex, kept on the DOM so items stay plain ListItems: the last focused item, else the
  // selected one, else the first is the Tab stop; every other item is -1.
  const managed = useRef(false);
  const sync = () => {
    const root = rootRef.current;
    if (!root) return;
    if (!navigable) {
      // Hand the items back to their own tabindex when navigation is switched off.
      if (managed.current) root.querySelectorAll<HTMLElement>(ITEM).forEach((el) => el.removeAttribute("tabindex"));
      managed.current = false;
      return;
    }
    managed.current = true;
    const items = reachable(root);
    const stop = (last.current && items.includes(last.current) ? last.current : null) ?? items.find((el) => el.matches(".list__item--selected")) ?? items[0];
    root.querySelectorAll<HTMLElement>(ITEM).forEach((el) => (el.tabIndex = el === stop ? 0 : -1));
  };
  useLayoutEffect(sync);
  return (
    <ListRoleContext.Provider value={role}>
      <ListSizeContext.Provider value={size ?? inherited}>
      <div
        ref={rootRef}
        role={role}
        className={cx("list", bordered && "list--bordered", bleed && `list--bleed list--bleed-${size ?? inherited ?? "sm"}`, className)}
        onFocus={(e) => {
          if (navigable && (e.target as HTMLElement).matches(ITEM)) {
            last.current = e.target as HTMLElement;
            sync();
          }
          onFocus?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!navigable || e.defaultPrevented) return;
          const target = navTarget(e, reachable(e.currentTarget), "vertical", true);
          if (!target) return;
          e.preventDefault();
          target.focus();
        }}
        {...rest}
      >
        {children}
      </div>
      </ListSizeContext.Provider>
    </ListRoleContext.Provider>
  );
}

export type ListItemProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "color"> & {
  icon?: IconType;
  /** Any element before the label, e.g. an Avatar. */
  leading?: ReactNode;
  label: ReactNode;
  description?: ReactNode;
  /** Rendered at the end of the row, e.g. a keyboard shortcut. */
  trailing?: ReactNode;
  /** Icon at the end of the row, e.g. a chevron for a submenu. */
  trailingIcon?: IconType;
  /** Render the item as a link. */
  href?: string;
  selected?: boolean;
  /** Accent color: primary for the main action, danger for destructive ones. */
  color?: "primary" | "danger";
  /** Alias for color="danger". */
  danger?: boolean;
  /** Nested ListItems, rendered indented below this one with a guide line. */
  children?: ReactNode;
  /** Show a chevron that expands and collapses the children. */
  collapsible?: boolean;
  defaultExpanded?: boolean;
};

export function ListItem({ icon, leading, label, description, trailing, trailingIcon, selected, color, danger, children, collapsible, defaultExpanded = true, href, className, onClick, ...rest }: ListItemProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const listRole = useContext(ListRoleContext);
  const size = useContext(ListSizeContext);
  const hasChildren = children !== undefined && children !== null && children !== false;
  const item = (
    <Button
      variant="ghost"
      block
      size={size}
      icon={icon}
      leading={leading}
      trailingIcon={trailingIcon}
      trailing={
        collapsible && hasChildren ? (
          <>
            {trailing}
            <Icon name="chevronDown" className={cx("list__toggle", expanded && "list__toggle--expanded")} />
          </>
        ) : (
          trailing
        )
      }
      role={listRole === "menu" ? "menuitem" : listRole === "listbox" ? "option" : undefined}
      // Items of a menu or listbox are reached with arrow keys, not Tab.
      tabIndex={listRole ? -1 : undefined}
      href={href}
      active={selected}
      aria-expanded={collapsible && hasChildren ? expanded : undefined}
      className={cx("list__item", selected && "list__item--selected", (danger ? "danger" : color) && `list__item--${danger ? "danger" : color}`, className)}
      onClick={(e) => {
        if (collapsible && hasChildren) setExpanded((v) => !v);
        onClick?.(e);
      }}
      {...rest}
    >
      {description ? <TextPair size={size === "sm" ? "sm" : "md"} title={label} description={description} /> : label}
    </Button>
  );
  if (!hasChildren) return item;
  // Each child gets its own guide segment so the one beside a selected item can be highlighted.
  const rows = Children.map(children, (child) =>
    child ? (
      <div className="list__child">
        <span className="list__guide" aria-hidden />
        <div className="list__child-content">{child}</div>
      </div>
    ) : null,
  );
  const childrenBlock = (
    <div className="list__children" role="group">
      {rows}
    </div>
  );
  return (
    <div className="list__node">
      {item}
      {collapsible ? <Reveal open={expanded}>{childrenBlock}</Reveal> : childrenBlock}
    </div>
  );
}

export type ListSectionProps = {
  /** Optional uppercase heading shown above the items. */
  title?: ReactNode;
  /** Shown at the end of the heading row, e.g. a count, a date or a button. */
  trailing?: ReactNode;
  /** Clicking the title shows or hides the items, with a chevron after it. */
  collapsible?: boolean;
  defaultExpanded?: boolean;
  className?: string;
  children: ReactNode;
};

/** Groups items under a heading. Consecutive sections are separated by a divider automatically. */
export function ListSection({ title, trailing, collapsible, defaultExpanded = true, className, children }: ListSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const headingId = useId();
  const toggle = collapsible && title;
  return (
    <div role="group" aria-labelledby={title ? headingId : undefined} className={cx("list__section", className)}>
      {(title || trailing) && (
        <Text as="div" size="label" tone="subtle" className="list__heading">
          {toggle ? (
            <button type="button" id={headingId} className="list__heading-text list__heading-toggle" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
              {title}
              <Icon name="chevronDown" className={cx("list__toggle", expanded && "list__toggle--expanded")} />
            </button>
          ) : (
            <span id={headingId} className="list__heading-text">{title}</span>
          )}
          {trailing && <span className="list__heading-trailing">{trailing}</span>}
        </Text>
      )}
      {toggle ? <Reveal open={expanded}><div className="list__section-items">{children}</div></Reveal> : children}
    </div>
  );
}

export function ListDivider() {
  return <Divider className="list__divider" />;
}

export function ListText({ children }: { children: ReactNode }) {
  return <Text as="div" size="sm" tone="muted" className="list__text">{children}</Text>;
}

export function ListHeading({ children }: { children: ReactNode }) {
  return <Text as="div" size="label" tone="subtle" className="list__heading">{children}</Text>;
}
