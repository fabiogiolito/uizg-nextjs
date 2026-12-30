"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx";
import { Icon, type IconType } from "./Icon";
import { useLabels, useProvidedLocale } from "./Locale";

export type Presence = "online" | "away" | "busy" | "offline";

export type AvatarProps = {
  /** Used for initials and the alt text. */
  name: string;
  src?: string;
  /** Shown instead of initials when there is no image, e.g. for a project. */
  emoji?: string;
  /** Shown instead of initials when there is no image or emoji. */
  icon?: IconType;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  /** rounded: corners at 30% of the size, rounder than square at every size. */
  shape?: "circle" | "rounded" | "square";
  presence?: Presence;
  /** Small element overlaid at the bottom right, e.g. a company logo. */
  badge?: ReactNode;
  className?: string;
};

function initials(name: string, count: 1 | 2) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (count === 1 ? first : first + last).toUpperCase();
}

/** Stable hue from the name, so the same person always gets the same color. */
function hue(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

export function Avatar({ name, src, emoji, icon, size = "md", shape = "circle", presence, badge, className }: AvatarProps) {
  const t = useLabels();
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;
  return (
    <span
      className={cx(
        "avatar",
        size !== "md" && `avatar--${size}`,
        shape !== "circle" && `avatar--${shape}`,
        presence && "avatar--presence",
        !!badge && "avatar--badge",
        className,
      )}
      style={{ "--avatar-hue": hue(name) } as CSSProperties}
      title={name}
    >
      <span className="avatar__body">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="avatar__image" src={src} alt={name} onError={() => setFailed(true)} />
        ) : emoji || icon ? (
          <span className={emoji ? "avatar__emoji" : "avatar__icon"} role="img" aria-label={name}>
            {emoji ?? <Icon name={icon!} />}
          </span>
        ) : (
          // aria-label is ignored on a plain span; role="img" makes the initials stand for the name.
          <span className="avatar__initials" role="img" aria-label={name}>
            {/* The smallest size only fits one letter. */}
            {initials(name, size === "xs" ? 1 : 2)}
          </span>
        )}
      </span>
      {presence && <span className={cx("avatar__presence", `avatar__presence--${presence}`)} role="img" aria-label={t.presence(presence)} />}
      {badge && <span className="avatar__badge">{badge}</span>}
    </span>
  );
}

export type AvatarGroupProps = {
  size?: AvatarProps["size"];
  /** row: overlapping in a line. stack: packed into one avatar-sized tile, two on a diagonal, three or four in a 2×2 grid. */
  variant?: "row" | "stack";
  /** Show at most this many avatars (row only; stack shows up to four cells). */
  max?: number;
  /** Show a "+N" counter for the avatars left out. On by default. */
  counter?: boolean;
  className?: string;
  /** Avatar children. */
  children: ReactNode[];
};

/** Several avatars as one: an overlapping row (each masks an outline where the next overlaps), or a stack that fits in a single avatar's space. */
export function AvatarGroup({ size = "md", variant = "row", max, counter = true, className, children }: AvatarGroupProps) {
  const t = useLabels();
  const items = children.filter(Boolean);
  const stack = variant === "stack";
  // Stack: up to four cells; past four, three avatars and a counter (or four avatars without one).
  const limit = stack ? (items.length > 4 ? (counter ? 3 : 4) : 4) : max;
  const visible = limit ? items.slice(0, limit) : items;
  const rest = items.length - visible.length;
  const cells = Math.min(4, visible.length + (counter && rest > 0 ? 1 : 0));
  return (
    <span className={cx("avatar-group", size !== "md" && `avatar-group--${size}`, stack && `avatar-group--stack avatar-group--stack-${cells}`, className)}>
      {visible}
      {counter && rest > 0 && (
        <span className={cx("avatar", "avatar--counter", !stack && size !== "md" && `avatar--${size}`)} title={t.moreCount(rest)}>
          <span className="avatar__body">
            <span className="avatar__initials" role="img" aria-label={t.moreCount(rest)}>+{rest}</span>
          </span>
        </span>
      )}
      {stack && cells === 3 && <span className="avatar-group__empty" aria-hidden="true" />}
    </span>
  );
}

export type DateAvatarProps = {
  date: Date | string | number;
  /** Small line above the day: the weekday (THU) or the month (MAR). */
  top?: "weekday" | "month";
  size?: AvatarProps["size"];
  shape?: AvatarProps["shape"];
  /** Defaults to the browser's locale. */
  locale?: string;
  className?: string;
};

/** A calendar-page tile the size of an Avatar: weekday or month above the day of the month. xs shows only the day. */
export function DateAvatar({ date, top = "weekday", size = "md", shape = "rounded", locale: localeProp, className }: DateAvatarProps) {
  const provided = useProvidedLocale();
  const locale = localeProp ?? provided;
  const d = new Date(date);
  const label = d.toLocaleDateString(locale, top === "month" ? { month: "short" } : { weekday: "short" }).replace(".", "");
  return (
    <time
      className={cx("avatar", "avatar--date", size !== "md" && `avatar--${size}`, shape !== "circle" && `avatar--${shape}`, className)}
      dateTime={d.toISOString().slice(0, 10)}
      title={d.toLocaleDateString(locale, { dateStyle: "full" })}
    >
      <span className="avatar__body">
        {size !== "xs" && <span className="avatar__date-top">{label}</span>}
        <span className="avatar__date-day">{d.getDate()}</span>
      </span>
    </time>
  );
}
