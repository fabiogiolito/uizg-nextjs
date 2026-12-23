"use client";

import Link from "next/link";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { cx } from "@/components/cx";
import { registry } from "./registry";
import type { DocEntry, Props } from "./types";

const defaults = (entry: DocEntry): Props => ({
  ...Object.fromEntries(Object.entries(entry.controls).map(([k, c]) => [k, "default" in c ? c.default : undefined])),
  ...(entry.states?.[0]?.props ?? {}),
});
// Columns each tile spans, so big layouts read at a useful size. Anything not listed takes one.
const SPAN: Record<string, number> = {
  split: 2, board: 2, chat: 2, composer: 2, questionnaire: 2, card: 2, "data-list": 2, "task-list": 2, toolbar: 2, "action-bar": 2, banner: 2, steps: 2,
  blockquote: 2, frame: 2, "title-bar": 2, "status-bar": 2, "empty-state": 2, progress: 2, shimmer: 2, textarea: 2, choice: 2, "token-input": 2, tabs: 2, citations: 2,
  icon: 3, table: 3, 
  pagination: 2, skeleton: 2, breadcrumbs: 2, message: 2,
};
const TALL = new Set(["side-nav", "tree", "split", "board", "chat", "list", "collapsible-group", "frame", "calendar", "empty-state"]);
// People and activity.
SPAN["activity-feed"] = 2;
SPAN["member-list"] = 2;
TALL.add("activity-feed").add("member-list");
// SaaS pages.
Object.assign(SPAN, { "app-shell": 3, "plan-card": 3, "filter-bar": 2 });
for (const slug of ["app-shell", "plan-card"]) TALL.add(slug);
// Desktop apps.
Object.assign(SPAN, { panes: 2, "document-tabs": 2, "menu-bar": 2 });
SPAN.board = 3;
SPAN.navbar = 3;
SPAN["image-viewer"] = 2;
SPAN.carousel = 2;
// Charts: a dashboard row.
Object.assign(SPAN, { "bar-chart": 2, "line-chart": 2, "area-chart": 2 });
for (const slug of ["bar-chart", "line-chart", "area-chart", "donut-chart"]) TALL.add(slug);
// Rows a tall tile spans beyond the default 2.
const ROWS: Record<string, number> = { board: 3 };
for (const slug of ["panes", "inspector", "questionnaire"]) TALL.add(slug);
// Media.
Object.assign(SPAN, { "audio-player": 2, "video-player": 2 });
TALL.add("video-player");

// Grid order: most common and simple first, composed layouts last. Slugs not listed keep registry order at the end.
const ORDER = [
  "button", "input", "checkbox", "radio", "switch", "select", "textarea", "badge", "avatar", "link", "text", "text-pair", "icon", "kbd", "code",
  "divider", "card", "tooltip", "spinner", "progress", "skeleton", "slider", "number-input", "segmented", "tabs", "button-group", "toggle-button", "copy-button",
  "breadcrumbs", "pagination", "token", "swatch", "blockquote", "banner", "toast", "dropdown", "popover", "modal", "drawer", "list", "collapsible",
  "choice", "steps", "carousel", "empty-state", "shimmer", "stat-tile", "usage-meter", "sparkline", "donut-chart", "bar-chart", "line-chart", "area-chart", "data-list", "table", "attachment", "image-viewer", "hover-card",
  "context-menu", "autocomplete", "token-input", "drop-zone", "color-picker", "date-picker", "date-range-picker", "calendar", "collapsible-group",
  "divider", "card", "tooltip", "spinner", "progress", "skeleton", "slider", "rating", "number-input", "password-input", "one-time-code-input", "segmented", "tabs", "button-group", "copy-button",
  "breadcrumbs", "pagination", "token", "swatch", "blockquote", "banner", "toast", "dropdown", "popover", "modal", "drawer", "list", "collapsible",
  "choice", "steps", "empty-state", "shimmer", "stat-tile", "usage-meter", "sparkline", "data-list", "table", "attachment", "hover-card",
  "context-menu", "autocomplete", "token-input", "drop-zone", "color-picker", "time-picker", "date-picker", "date-range-picker", "calendar", "collapsible-group",
  "tree", "toolbar", "action-bar", "filter-bar", "navbar", "title-bar", "status-bar", "menu-bar", "document-tabs", "code-block", "frame",
  "citations", "task-list", "activity-feed", "member-list", "notification-center", "plan-card", "command-palette", "inspector", "reactions", "message", "composer",
  "choice", "steps", "empty-state", "shimmer", "stat-tile", "usage-meter", "sparkline", "waveform", "audio-player", "data-list", "table", "attachment", "hover-card",
  "context-menu", "autocomplete", "token-input", "drop-zone", "color-picker", "date-picker", "date-range-picker", "calendar", "collapsible-group",
  "tree", "toolbar", "action-bar", "filter-bar", "navbar", "title-bar", "status-bar", "menu-bar", "document-tabs", "code-block", "frame", "video-player",
  "citations", "task-list", "activity-feed", "member-list", "notification-center", "plan-card", "command-palette", "inspector", "message", "composer",
  "chat", "questionnaire", "side-nav", "panes", "split", "board", "app-shell",
];
// Grid-only tweaks: props over the defaults, and a tight surface Card around the preview.
const GRID: Record<string, { props?: Props; panel?: boolean }> = { "filter-bar": { props: { search: "none" }, panel: true } };
Object.assign(GRID, { "bar-chart": { props: { height: 340 } }, "line-chart": { props: { height: 340 } }, "area-chart": { props: { height: 340 } }, "donut-chart": { props: { height: 300 } } });
const rank = (slug: string) => (ORDER.indexOf(slug) + 1 || ORDER.length + 1);
const ordered = [...registry].sort((a, b) => rank(a.slug) - rank(b.slug));

/** Every component rendered live with its default props. The preview stays interactive; the title opens the docs page. */
export function Bento() {
  return (
    <div className="bento">
      <section className="bento__tile">
        <Link href="/colors" className="bento__head">
          <span className="bento__name">Colors</span>
          <span className="bento__group">Foundations</span>
          <Icon name="arrowUpRight" />
        </Link>
        <div className="bento__preview">
          <div className="bento__swatches">
            {["bg", "surface", "surface-hover"].map((n) => (
              <div key={n} className="bento__swatch">
                <span style={{ background: `var(--color-${n})` }} />
                {n}
              </div>
            ))}
          </div>
        </div>
      </section>
      {ordered.map((e) => (
        <section key={e.slug} data-slug={e.slug} className={cx("bento__tile", SPAN[e.slug] > 1 && `bento__tile--span-${SPAN[e.slug]}`, TALL.has(e.slug) && "bento__tile--tall", ROWS[e.slug] === 3 && "bento__tile--rows-3")}>
          <Link href={`/components/${e.slug}`} className="bento__head">
            <span className="bento__name">{e.name}</span>
            <span className="bento__group">{e.group}</span>
            <Icon name="arrowUpRight" />
          </Link>
          <div className={cx("bento__preview", e.previewFlush && "bento__preview--flush", e.previewOn === "surface" && "bento__preview--surface")}>
            <div className="bento__stage">
              {GRID[e.slug]?.panel
                ? <Card variant="surface" size="sm" style={{ width: "100%" }}>{e.render({ ...defaults(e), ...GRID[e.slug].props })}</Card>
                : e.render({ ...defaults(e), ...GRID[e.slug]?.props })}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
