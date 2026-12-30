"use client";

import type { ReactNode } from "react";
import { useLabels } from "./Locale";
import { Text } from "./Text";
import { cx } from "./cx";
import { Button } from "./Button";
import { Dropdown } from "./Dropdown";
import { Icon, type IconType } from "./Icon";
import { ListItem } from "./List";

export type Crumb = {
  label: string;
  /** Link target. Without href or onClick the crumb is plain text. */
  href?: string;
  onClick?: () => void;
  icon?: IconType;
};

export type BreadcrumbsProps = {
  /** Path from the root to the current page; the last item is the current page. */
  items: Crumb[];
  /** Above this many items, the middle ones collapse into a menu. The first and the last (maxItems - 2) stay. */
  maxItems?: number;
  /** Between items: "chevron" (default, flips in right-to-left text), "slash", or any node. */
  separator?: "chevron" | "slash" | ReactNode;
  "aria-label"?: string;
  className?: string;
};

/**
 * Where the current page sits in a hierarchy: a nav landmark with an ordered list, links for the
 * ancestors and aria-current on the last item. Long paths collapse their middle into a Dropdown.
 */
export function Breadcrumbs({ items, maxItems = 4, separator, "aria-label": ariaLabel, className }: BreadcrumbsProps) {
  const t = useLabels();
  const collapse = items.length > Math.max(maxItems, 3);
  const tail = Math.max(maxItems - 2, 1);
  const hidden = collapse ? items.slice(1, items.length - tail) : [];
  const shown: (Crumb | "more")[] = collapse ? [items[0], "more", ...items.slice(items.length - tail)] : items;
  const sep = (
    <span className="breadcrumbs__separator" aria-hidden="true">
      {separator === "slash" ? "/" : separator === undefined || separator === "chevron" ? <Icon name="chevronRight" /> : separator}
    </span>
  );

  return (
    <nav aria-label={ariaLabel ?? t.breadcrumbs} className={cx("breadcrumbs", className)}>
      <ol className="breadcrumbs__list">
        {shown.map((item, i) => {
          const last = i === shown.length - 1;
          return (
            <li key={item === "more" ? "more" : i} className="breadcrumbs__item">
              {item === "more" ? (
                <Dropdown size="sm" variant="ghost" icon="more" hideChevron triggerLabel={t.showMore(hidden.length)} className="breadcrumbs__more">
                  {hidden.map((c, j) => (
                    <ListItem key={j} icon={c.icon} label={c.label} href={c.href} onClick={c.onClick} />
                  ))}
                </Dropdown>
              ) : last || (!item.href && !item.onClick) ? (
                <Text as="span" size="sm" tone={last ? "default" : "muted"} weight={last ? "medium" : undefined} className="breadcrumbs__text" aria-current={last ? "page" : undefined}>
                  {item.icon && <Icon name={item.icon} />}
                  {item.label}
                </Text>
              ) : (
                <Button size="sm" variant="ghost" icon={item.icon} href={item.href} onClick={item.onClick} className="breadcrumbs__link">
                  {item.label}
                </Button>
              )}
              {!last && sep}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
