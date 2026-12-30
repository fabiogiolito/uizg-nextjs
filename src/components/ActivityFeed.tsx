"use client";

import type { ReactNode } from "react";
import { cx } from "./cx";
import { Avatar } from "./Avatar";
import { Icon, type IconType } from "./Icon";
import { useLabels, useProvidedLocale } from "./Locale";
import { RelativeTime } from "./RelativeTime";
import { Text } from "./Text";

export type ActivityActor = { name: string; avatar?: string };

export type ActivityEvent = {
  id: string;
  /** Who did it. Shown as the marker (an Avatar) and in bold at the start of the line. */
  actor?: ActivityActor;
  /** Marker icon, for system events or to show the kind of change instead of the actor's face. */
  icon?: IconType;
  /** Tints the icon marker. */
  color?: "primary" | "success" | "warning" | "danger";
  /** What happened, after the actor: "commented on", "moved the issue to". */
  verb: ReactNode;
  /** What it happened to, after the verb. Usually a link. */
  target?: ReactNode;
  time: Date | string | number;
  /** Attached content under the line: a comment, a diff, attachments. */
  content?: ReactNode;
};

export type ActivityFeedProps = {
  events: ActivityEvent[];
  /** Split events under a heading per day: Today, Yesterday, then the date. */
  groupByDay?: boolean;
  /** Fixed reference time for relative timestamps. Defaults to the clock, and they keep up with it. */
  now?: Date;
  /** BCP 47 locale for times and dates. Defaults to the browser's. */
  locale?: string;
  "aria-label"?: string;
  className?: string;
};

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
function dayLabel(d: Date, now: Date, locale?: string) {
  const midnight = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((midnight(d) - midnight(now)) / 86400000);
  if (days === 0 || days === -1) {
    const text = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(days, "day");
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  return d.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric", year: d.getFullYear() === now.getFullYear() ? undefined : "numeric" });
}

/**
 * A vertical timeline of events: a marker (the actor's avatar or an icon) on a connecting line,
 * actor + verb + target, a relative timestamp and optional attached content. Events are shown in
 * the order given and can be grouped under a heading per day.
 */
export function ActivityFeed({ events, groupByDay = true, now: nowProp, locale: localeProp, "aria-label": ariaLabel, className }: ActivityFeedProps) {
  const t = useLabels();
  const provided = useProvidedLocale();
  const locale = localeProp ?? provided;
  const now = nowProp ?? new Date();
  const groups: { key: string; label: string; events: ActivityEvent[] }[] = [];
  for (const event of events) {
    const date = new Date(event.time);
    const key = groupByDay ? dayKey(date) : "all";
    const last = groups[groups.length - 1];
    if (last?.key === key) last.events.push(event);
    else groups.push({ key, label: dayLabel(date, now, locale), events: [event] });
  }

  const list = (items: ActivityEvent[]) => (
    <ol className="activity-feed__list">
      {items.map((e) => (
        <li key={e.id} className="activity-feed__item">
          <span className={cx("activity-feed__marker", !e.actor || e.icon ? "activity-feed__marker--icon" : undefined, e.color && `activity-feed__marker--${e.color}`)}>
            {e.icon || !e.actor ? <Icon name={e.icon ?? "circle"} /> : <Avatar name={e.actor.name} src={e.actor.avatar} size="sm" />}
          </span>
          <div className="activity-feed__body">
            <p className="activity-feed__line">
              {e.actor && <span className="activity-feed__actor">{e.actor.name}</span>} {e.verb}
              {e.target && <> {e.target}</>}
              <Text as="span" size="sm" tone="subtle" className="activity-feed__time">
                <span aria-hidden> · </span>
                <RelativeTime date={e.time} now={nowProp} locale={locale} />
              </Text>
            </p>
            {e.content && <div className="activity-feed__content">{e.content}</div>}
          </div>
        </li>
      ))}
    </ol>
  );

  return (
    <div role="region" aria-label={ariaLabel ?? t.activity} className={cx("activity-feed", className)}>
      {groupByDay
        ? groups.map((g) => (
            <section key={g.key} className="activity-feed__group">
              <Text as="h3" size="label" tone="subtle" suppressHydrationWarning>{g.label}</Text>
              {list(g.events)}
            </section>
          ))
        : list(events)}
    </div>
  );
}
