"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { cx } from "@/components/cx";
import { registry } from "./registry";
import type { DocEntry, Props } from "./types";

const defaults = (entry: DocEntry): Props => ({
  ...Object.fromEntries(Object.entries(entry.controls).map(([k, c]) => [k, "default" in c ? c.default : undefined])),
  ...(entry.states?.[0]?.props ?? {}),
});
// Big layouts get two columns so they read at a useful size.
const WIDE = new Set(["side-nav", "split", "board", "table", "chat", "composer", "questionnaire", "card", "data-list", "task-list", "toolbar", "action-bar", "banner", "steps"]);
const TALL = new Set(["side-nav", "split", "board", "table", "chat", "questionnaire", "icon", "card", "list", "task-list", "collapsible-group", "data-list"]);

/** Every component rendered live with its default props. The preview stays interactive; the title opens the docs page. */
export function Bento() {
  return (
    <div className="bento">
      {registry.filter((e) => e.group !== "Docs").map((e) => (
        <section key={e.slug} className={cx("bento__tile", WIDE.has(e.slug) && "bento__tile--wide", TALL.has(e.slug) && "bento__tile--tall")}>
          <Link href={`/components/${e.slug}`} className="bento__head">
            <span className="bento__name">{e.name}</span>
            <span className="bento__group">{e.group}</span>
            <Icon name="arrowUpRight" />
          </Link>
          <div className={cx("bento__preview", e.previewFlush && "bento__preview--flush", e.previewOn === "surface" && "bento__preview--surface")}>
            <div className="bento__stage">{e.render(defaults(e))}</div>
          </div>
        </section>
      ))}
    </div>
  );
}
