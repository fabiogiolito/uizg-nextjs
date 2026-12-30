"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";
import { Icon, type IconType } from "./Icon";
import { navItems, navTarget } from "./keyboard";
import { useLabels, useProvidedLocale } from "./Locale";
import { Popover } from "./Popover";
import { RelativeTime } from "./RelativeTime";
import { TabPanel, Tabs } from "./Tabs";
import { Text } from "./Text";
import { Tooltip } from "./Tooltip";
import { formatFullDate } from "./formatRelative";

export type NotificationItem = {
  id: string;
  /** Who it is from; shown as an Avatar. */
  actor?: { name: string; avatar?: string };
  /** Shown instead of an avatar, for system notifications. */
  icon?: IconType;
  title: ReactNode;
  description?: ReactNode;
  time: Date | string | number;
  read?: boolean;
};

export type NotificationCenterProps = {
  notifications: NotificationItem[];
  /** Clicking a notification. It is also marked read. */
  onSelect?: (notification: NotificationItem) => void;
  /** Mark one notification read or unread. Adds the per-item toggle. */
  onReadChange?: (id: string, read: boolean) => void;
  /** Adds the "Mark all as read" button. */
  onReadAll?: () => void;
  /** Adds a per-item remove button. */
  onDismiss?: (id: string) => void;
  /** Initial filter. */
  defaultFilter?: "all" | "unread";
  /** Panel heading. */
  title?: string;
  /** Fixed reference time for relative timestamps. Defaults to the clock, and they keep up with it. */
  now?: Date;
  align?: "start" | "center" | "end";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const ITEM = ".notification-center__main";

/** Before a row leaves the list, focus moves to the next row (or the previous, or the panel), so it is not lost. */
function focusNeighbor(from: HTMLElement) {
  const row = from.closest("li");
  const next = (row?.nextElementSibling ?? row?.previousElementSibling)?.querySelector<HTMLElement>(ITEM);
  (next ?? from.closest<HTMLElement>('[role="dialog"]'))?.focus();
}

/**
 * A bell button with an unread count that opens the notification panel: All and Unread tabs, mark
 * all as read, and a list of notifications with avatar, text, time and an unread dot. The list is
 * one Tab stop; arrows, Home and End move between notifications, and Tab reaches the focused
 * notification's actions.
 */
export function NotificationCenter({ notifications, onSelect, onReadChange, onReadAll, onDismiss, defaultFilter = "all", title: titleProp, now, align = "end", size, className }: NotificationCenterProps) {
  const labels = useLabels();
  const locale = useProvidedLocale();
  const title = titleProp ?? labels.notifications;
  const id = useId();
  const [filter, setFilter] = useState(defaultFilter);
  const [active, setActive] = useState<string | null>(null);
  const unread = notifications.filter((n) => !n.read).length;
  const shown = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;
  const tabStop = shown.find((n) => n.id === active)?.id ?? shown[0]?.id;

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    // Only from a notification itself, so arrow keys inside its actions do nothing surprising.
    if (!(e.target as HTMLElement).matches(ITEM)) return;
    const target = navTarget(e, navItems(e.currentTarget, ITEM), "vertical");
    if (!target) return;
    e.preventDefault();
    target.focus();
  };

  const content = (
    <div className="notification-center__content">
      <div className="notification-center__header">
        <Text as="h2" weight="bold">{title}</Text>
        {onReadAll && (
          <Button size="sm" variant="ghost" icon="checkCheck" disabled={!unread} onClick={onReadAll}>
            {labels.markAllRead}
          </Button>
        )}
      </div>
      <Tabs
        id={id}
        size="sm"
        aria-label={labels.filterNotifications}
        value={filter}
        onChange={(v) => setFilter(v as "all" | "unread")}
        className="notification-center__tabs"
        items={[
          { value: "all", label: labels.all },
          { value: "unread", label: labels.unreadFilter, trailing: unread ? <Badge variant="flat" color="primary">{unread}</Badge> : undefined },
        ]}
      />
      <TabPanel tabsId={id} value={filter} tabIndex={-1} className="notification-center__body">
        {shown.length ? (
          <ul className="notification-center__list" onKeyDown={onListKeyDown}>
            {shown.map((n) => {
              const current = n.id === tabStop;
              return (
                <li key={n.id} className={cx("notification-center__item", !n.read && "notification-center__item--unread")} onFocus={() => setActive(n.id)}>
                  <button
                    type="button"
                    className="notification-center__main"
                    tabIndex={current ? 0 : -1}
                    onClick={(e) => {
                      if (!n.read && onReadChange && filter === "unread") focusNeighbor(e.currentTarget);
                      if (!n.read) onReadChange?.(n.id, true);
                      onSelect?.(n);
                    }}
                  >
                    <span className="notification-center__marker">
                      {n.icon || !n.actor ? (
                        <span className="notification-center__icon"><Icon name={n.icon ?? "bell"} /></span>
                      ) : (
                        <Avatar name={n.actor.name} src={n.actor.avatar} size="sm" />
                      )}
                    </span>
                    <span className="notification-center__text">
                      <span className="notification-center__item-title">{n.title}</span>
                      {n.description && <span className="notification-center__description">{n.description}</span>}
                      {/* Inside a button the time can't be a Tab stop of its own, so the tooltip is on hover only. */}
                      <Tooltip content={formatFullDate(new Date(n.time), locale)} className="notification-center__time">
                        <RelativeTime date={n.time} now={now} hideTooltip />
                      </Tooltip>
                    </span>
                    {!n.read && <span className="notification-center__dot" role="img" aria-label={labels.unread} />}
                  </button>
                  {(onReadChange || onDismiss) && (
                    <span className="notification-center__actions">
                      {onReadChange && (
                        <Button size="sm" variant="ghost" icon={n.read ? "mail" : "mailOpen"} aria-label={n.read ? labels.markUnread : labels.markRead} title={n.read ? labels.markUnread : labels.markRead} tabIndex={current ? 0 : -1} onClick={(e) => {
                            if (filter === "unread") focusNeighbor(e.currentTarget);
                            onReadChange(n.id, !n.read);
                          }} />
                      )}
                      {onDismiss && <Button size="sm" variant="ghost" icon="x" aria-label={labels.remove} title={labels.remove} tabIndex={current ? 0 : -1} onClick={(e) => {
                            focusNeighbor(e.currentTarget);
                            onDismiss(n.id);
                          }} />}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState size="sm" icon="bellOff" title={filter === "unread" ? labels.noUnread : labels.noNotifications} description={filter === "unread" ? labels.noUnreadHint : labels.noNotificationsHint} />
        )}
      </TabPanel>
    </div>
  );

  return (
    <Popover
      align={align}
      className={cx("notification-center", className)}
      panelClassName="notification-center__panel"
      content={content}
      trigger={(t) => (
        <span className="notification-center__trigger">
          <Button {...t} variant="ghost" size={size} icon="bell" aria-label={unread ? labels.titleWithUnread(title, unread) : title} />
          {unread > 0 && (
            <span className="notification-center__count" aria-hidden>
              <Badge variant="fill" color="danger">{unread > 99 ? "99+" : unread}</Badge>
            </span>
          )}
        </span>
      )}
    />
  );
}
