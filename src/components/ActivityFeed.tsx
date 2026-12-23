import type { ReactNode } from "react";
import { cx } from "./cx";
import { Avatar } from "./Avatar";
import { Icon, type IconType } from "./Icon";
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
  action: ReactNode;
  /** What it happened to, after the action. Usually a link. */
  target?: ReactNode;
  time: Date | string | number;
  /** Attached content under the line: a comment, a diff, attachments. */
  content?: ReactNode;
};

export type ActivityFeedProps = {
  events: ActivityEvent[];
  /** Split events under a heading per day: Today, Yesterday, then the date. */
  groupByDay?: boolean;
  /** Reference time for relative timestamps. Defaults to the current time. */
  now?: Date;
  /** BCP 47 locale for times and dates. Defaults to the browser's. */
  locale?: string;
  "aria-label"?: string;
  className?: string;
};

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60],
];

/** "3 hours ago", "yesterday", "in 2 days", "now": the largest whole unit, via Intl.RelativeTimeFormat. */
export function formatRelative(date: Date, now = new Date(), locale?: string) {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.trunc(seconds / size), unit);
  }
  return rtf.format(0, "second");
}

export type RelativeTimeProps = { time: Date | string | number; now?: Date; locale?: string; className?: string };

/**
 * A timestamp as relative text in a <time> element, with the machine-readable date and the full
 * date and time in a tooltip. The text depends on the clock, so server and client may differ.
 */
export function RelativeTime({ time, now, locale, className }: RelativeTimeProps) {
  const date = new Date(time);
  return (
    <time
      dateTime={date.toISOString()}
      title={date.toLocaleString(locale, { dateStyle: "full", timeStyle: "short" })}
      className={cx("relative-time", className)}
      suppressHydrationWarning
    >
      {formatRelative(date, now, locale)}
    </time>
  );
}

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
 * actor + action + target, a relative timestamp and optional attached content. Events are shown in
 * the order given and can be grouped under a heading per day.
 */
export function ActivityFeed({ events, groupByDay = true, now: nowProp, locale, "aria-label": ariaLabel = "Activity", className }: ActivityFeedProps) {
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
              {e.actor && <span className="activity-feed__actor">{e.actor.name}</span>} {e.action}
              {e.target && <> {e.target}</>}
              <Text as="span" size="sm" tone="subtle" className="activity-feed__time">
                <span aria-hidden> · </span>
                <RelativeTime time={e.time} now={now} locale={locale} />
              </Text>
            </p>
            {e.content && <div className="activity-feed__content">{e.content}</div>}
          </div>
        </li>
      ))}
    </ol>
  );

  return (
    <div role="region" aria-label={ariaLabel} className={cx("activity-feed", className)}>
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
