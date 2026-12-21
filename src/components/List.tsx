"use client";

import { Children, createContext, useContext, useId, useState, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Reveal } from "./Collapsible";
import { cx } from "./cx";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";
import { TextPair } from "./TextPair";

/** The role of the enclosing List, so items take the matching role: menuitem in a menu, option in a listbox. */
const ListRoleContext = createContext<ListProps["role"]>(undefined);

export type ListProps = Omit<HTMLAttributes<HTMLDivElement>, "role"> & {
  /** Draw a border and raised background around the list. */
  bordered?: boolean;
  /** menu and listbox make the items menuitems or options, reached with arrow keys instead of Tab. */
  role?: "menu" | "listbox";
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
};

/** Vertical list of ghost-button items. Used standalone or inside a Dropdown. */
export function List({ bordered, role, className, children, ...rest }: ListProps) {
  return (
    <ListRoleContext.Provider value={role}>
      <div role={role} className={cx("list", bordered && "list--bordered", className)} {...rest}>
        {children}
      </div>
    </ListRoleContext.Provider>
  );
}

export type ListItemProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "color"> & {
  icon?: IconName;
  /** Any element before the label, e.g. an Avatar. */
  leading?: ReactNode;
  label: ReactNode;
  description?: ReactNode;
  /** Rendered at the end of the row, e.g. a keyboard shortcut. */
  trailing?: ReactNode;
  /** Icon at the end of the row, e.g. a chevron for a submenu. */
  trailingIcon?: IconName;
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
  const hasChildren = children !== undefined && children !== null && children !== false;
  const item = (
    <Button
      variant="ghost"
      block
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
      {description ? <TextPair title={label} description={description} /> : label}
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
  /** Shown at the end of the heading row, e.g. a count or a date. */
  trailing?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Groups items under a heading. Consecutive sections are separated by a divider automatically. */
export function ListSection({ title, trailing, className, children }: ListSectionProps) {
  const headingId = useId();
  return (
    <div role="group" aria-labelledby={title ? headingId : undefined} className={cx("list__section", className)}>
      {(title || trailing) && (
        <div className="list__heading">
          <span id={headingId} className="list__heading-text">{title}</span>
          {trailing && <span className="list__heading-trailing">{trailing}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

export function ListDivider() {
  return <hr className="list__divider" />;
}

export function ListText({ children }: { children: ReactNode }) {
  return <div className="list__text">{children}</div>;
}

export function ListHeading({ children }: { children: ReactNode }) {
  return <div className="list__heading">{children}</div>;
}
