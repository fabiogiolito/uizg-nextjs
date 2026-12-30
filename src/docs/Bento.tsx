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
  blockquote: 2, frame: 2, "title-bar": 2, "status-bar": 2, "empty-state": 2, progress: 2, textarea: 2, choice: 2, "token-input": 2, tabs: 2, citations: 2,
  icon: 3, table: 3, 
  pagination: 2, skeleton: 2, breadcrumbs: 2, message: 2,
};
const TALL = new Set(["side-nav", "tree", "split", "board", "chat", "list", "sortable-list", "collapsible-group", "frame", "calendar", "empty-state"]);
// People and activity.
SPAN["activity-feed"] = 2;
SPAN["member-list"] = 2;
TALL.add("activity-feed").add("member-list");
// SaaS pages.
Object.assign(SPAN, { "app-shell": 3, "plan-card": 3, "filter-bar": 3 });
for (const slug of ["app-shell", "plan-card"]) TALL.add(slug);
// Desktop apps.
Object.assign(SPAN, { panes: 2, "document-tabs": 2, "menu-bar": 2 });
SPAN.board = 3;
SPAN.navbar = 2;
SPAN["bottom-bar"] = 2;
SPAN["image-viewer"] = 2;
SPAN["compare-slider"] = 2;
SPAN["mail-compose"] = 2;
SPAN.markdown = 2;
TALL.add("markdown");
TALL.add("emoji-picker");
TALL.add("infinite-scroll");
TALL.add("mail-compose");
SPAN.carousel = 2;
TALL.add("carousel");
SPAN.marquee = 2;
// Charts: a dashboard row.
Object.assign(SPAN, { "bar-chart": 2, "line-chart": 2, "area-chart": 2, "heatmap-table": 3, "scatter-chart": 2, "funnel-chart": 2 });
for (const slug of ["bar-chart", "line-chart", "area-chart", "donut-chart", "heatmap-table", "funnel-chart", "scatter-chart"]) TALL.add(slug);
// Rows a tall tile spans beyond the default 2.
const ROWS: Record<string, number> = { board: 3, "side-nav": 3, "event-calendar": 3 };
SPAN["event-calendar"] = 3;
SPAN.timeline = 3;
TALL.add("timeline");
for (const slug of ["panes", "inspector", "questionnaire"]) TALL.add(slug);
TALL.add("tour");
TALL.add("product-card");
TALL.add("image-cropper");
// Media.
Object.assign(SPAN, { "audio-player": 2, "video-player": 2 });
TALL.add("video-player");

// Grid order: most common and simple first, composed layouts last. Slugs not listed keep registry order at the end.
const ORDER = [
  "button", "input", "checkbox", "radio", "switch", "select", "textarea", "badge", "avatar", "avatar-group", "date-avatar", "avatar-input", "emoji-input", "link", "text", "text-pair", "icon", "kbd", "code", "relative-time",
  "divider", "card", "product-card", "tooltip", "spinner", "progress", "circular-progress", "skeleton", "slider", "rating", "number-input", "quantity-stepper", "password-input", "phone-input", "one-time-code-input", "segmented", "tabs", "button-group", "toggle-button", "copy-button",
  "breadcrumbs", "pagination", "infinite-scroll", "token", "swatch", "blockquote", "banner", "toast", "dropdown", "popover", "modal", "confirm-dialog", "drawer", "tour", "list", "collapsible",
  "choice", "steps", "marquee", "carousel", "empty-state", "shimmer", "stat-tile", "gauge", "sparkline", "donut-chart", "heatmap", "heatmap-table", "bar-chart", "line-chart", "area-chart", "scatter-chart", "funnel-chart", "waveform", "audio-player", "data-list", "table", "attachment", "attachment-list", "sortable-list", "image-viewer", "image-cropper", "compare-slider", "hover-card",
  "context-menu", "autocomplete", "token-input", "drop-zone", "color-picker", "time-picker", "date-picker", "date-range-picker", "calendar", "event-calendar", "timeline", "collapsible-group",
  "tree", "toolbar", "action-bar", "bottom-bar", "filter-bar", "navbar", "title-bar", "status-bar", "menu-bar", "document-tabs", "code-block", "frame", "video-player",
  "citations", "task-list", "activity-feed", "member-list", "notification-center", "plan-card", "command-palette", "inspector", "reactions", "feedback", "tilt", "emoji-picker", "message", "markdown", "composer", "mail-compose",
  "chat", "questionnaire", "side-nav", "panes", "split", "board", "app-shell",
];
// Grid-only tweaks: props over the defaults, a tight surface Card around the preview (panel), or a Card on a surface tile (card).
const GRID: Record<string, { props?: Props; panel?: boolean; start?: boolean; card?: boolean }> = { "filter-bar": { props: { search: "none" }, panel: true }, checkbox: { start: true }, "mail-compose": { props: { drafts: false } }, tour: { props: { still: true } }, "image-cropper": { props: { compact: true } } };
for (const slug of ["bar-chart", "line-chart", "area-chart", "donut-chart", "heatmap-table", "funnel-chart", "scatter-chart"]) GRID[slug] = { card: true };
// The dataset with enough rows to fill the tile.
GRID["heatmap-table"].props = { data: "retention", title: "Retention", description: "People still active each month after joining" };
GRID.timeline = { props: { compact: true, title: "" } };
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
          <div className={cx("bento__preview", e.previewFlush && "bento__preview--flush", (e.previewOn === "surface" || GRID[e.slug]?.card) && "bento__preview--surface")}>
            <div className="bento__stage">
              {GRID[e.slug]?.card
                ? <Card className="bento-chart">{e.render({ ...defaults(e), ...GRID[e.slug].props })}</Card>
                : GRID[e.slug]?.panel
                ? <Card variant="surface" size="sm" style={{ width: "100%" }}>{e.render({ ...defaults(e), ...GRID[e.slug].props })}</Card>
                : GRID[e.slug]?.start
                  ? <div style={{ width: "100%" }}>{e.render({ ...defaults(e), ...GRID[e.slug].props })}</div>
                  : e.render({ ...defaults(e), ...GRID[e.slug]?.props })}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
