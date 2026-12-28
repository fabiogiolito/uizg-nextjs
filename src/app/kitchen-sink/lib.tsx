import type { CSSProperties, ReactNode } from "react";
import { Card, Text, cx } from "@/components";
import { bySlug } from "@/docs/registry";
import type { DocEntry, Props } from "@/docs/types";
import css from "./kitchen-sink.module.css";

/** What a group file gives the page: extra or better examples by registry slug. A slug left out shows its registry states. */
export type Examples = Record<string, () => ReactNode>;

/** Examples side by side, as many as fit at least `min` px wide. */
export function Grid({ min = 280, children }: { min?: number; children: ReactNode }) {
  return <div className={css.grid} style={{ "--ks-min": `${min}px` } as CSSProperties}>{children}</div>;
}

/** scroll: scrolls sideways when the component is wider than the page, as some are on a phone. A number is the narrowest it gets, in px. */
export function Example({ title, note, scroll, children }: { title?: ReactNode; note?: ReactNode; scroll?: boolean | number; children: ReactNode }) {
  return (
    <div className={css.example}>
      {title && <Text size="sm" tone="muted">{title}{note && <Text as="span" size="sm" tone="subtle"> · {note}</Text>}</Text>}
      <div className={cx(css.stage, !!scroll && css.scroll)}>{typeof scroll === "number" ? <div style={{ minWidth: scroll }}>{children}</div> : children}</div>
    </div>
  );
}

const defaults = (entry: DocEntry): Props => Object.fromEntries(Object.entries(entry.controls).map(([k, c]) => [k, "default" in c ? c.default : undefined]));

type StatesProps = {
  slug: string;
  /** Named presets on top of the registry's states. */
  more?: Record<string, Props>;
  /** Registry states to leave out, by name; true leaves out all of them. */
  skip?: string[] | true;
  min?: number;
  /** Each example in a Card, e.g. for charts. */
  card?: boolean;
  scroll?: boolean | number;
};

/** The registry's states of a component, captioned, plus any extra presets of its controls. */
export function States({ slug, more = {}, skip = [], min, card, scroll }: StatesProps) {
  const entry = bySlug(slug)!;
  const states = skip === true ? [] : (entry.states ?? [{ name: "Default", props: {} }]).filter((s) => !skip.includes(s.name));
  const all = [...states, ...Object.entries(more).map(([name, props]) => ({ name, props }))];
  return (
    <Grid min={min}>
      {all.map(({ name, props }) => {
        const live = entry.render({ ...defaults(entry), ...props });
        return <Example key={name} title={name} scroll={scroll}>{card ? <Card>{live}</Card> : live}</Example>;
      })}
    </Grid>
  );
}
