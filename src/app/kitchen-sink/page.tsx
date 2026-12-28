"use client";

import { Text } from "@/components";
import { registry } from "@/docs/registry";
import { actions } from "./actions";
import { charts } from "./charts";
import { conversation } from "./conversation";
import { data } from "./data";
import { inputs } from "./inputs";
import css from "./kitchen-sink.module.css";
import { layout } from "./layout-blocks";
import { States, type Examples } from "./lib";
import { media } from "./media";
import { navigation } from "./navigation";
import { overlays } from "./overlays";
import { products } from "./products";
import { status } from "./status";
import { typography } from "./typography";

const examples: Examples = { ...typography, ...layout, ...actions, ...status, ...inputs, ...navigation, ...overlays, ...data, ...charts, ...media, ...conversation };

// The registry keeps charts under Data and has two one-off groups; here charts stand alone and the one-offs join a neighbour.
const groupOf = (e: { slug: string; group: string }) => (e.slug in charts ? "Charts" : (({ Docs: "Media", Content: "Conversation" }) as Record<string, string>)[e.group] ?? e.group);
const order = ["Typography", "Actions", "Inputs", "Status", "Navigation", "Overlays", "Blocks", "Layout", "Data", "Charts", "Media", "Conversation"];
const names = Array.from(new Set([...order, ...registry.map(groupOf)]));

type Section = { id: string; name: string; description?: string; docs?: boolean; body: React.ReactNode };
const component = ({ slug, name, description }: (typeof registry)[number]): Section => {
  const Body = examples[slug];
  return { id: slug, name, description, docs: true, body: Body ? <Body /> : <States slug={slug} /> };
};
// Every registry entry gets a section, so a new component shows up here without touching this page.
const groups: { name: string; sections: Section[] }[] = [
  { name: "In a product", sections: products.map(({ Body, ...s }) => ({ ...s, body: <Body /> })) },
  ...names.map((name) => ({ name, sections: registry.filter((e) => groupOf(e) === name).map(component) })),
];
const groupId = (name: string) => `group-${name.toLowerCase().replaceAll(" ", "-")}`;

export default function KitchenSink() {
  return (
    <div className={css.page}>
      <header className="stack">
        <Text size="display">Kitchen sink</Text>
        <Text size="lg" tone="muted" relaxed>Every component on one page, to check a theme, density, radius or dark mode at a glance.</Text>
        <nav aria-label="On this page" className={css.index}>
          {groups.map((g) => (
            <div key={g.name} style={{ display: "contents" }}>
              <Text as="a" size="sm" weight="medium" className="link" href={`#${groupId(g.name)}`}>{g.name}</Text>
              <div className={css.indexLinks}>
                {g.sections.map((s) => <Text key={s.id} as="a" size="sm" tone="muted" href={`#${s.id}`}>{s.name}</Text>)}
              </div>
            </div>
          ))}
        </nav>
      </header>
      {groups.map((g) => (
        <div key={g.name} id={groupId(g.name)} role="region" aria-label={g.name} className={css.group}>
          <Text as="h2" size="title">{g.name}</Text>
          {g.sections.map((s) => (
            <section key={s.id} id={s.id} aria-label={s.name} className={css.section}>
              <div className="stack stack--tight">
                <div className="row">
                  <Text as="h3" size="lg" weight="bold"><a href={`#${s.id}`} style={{ color: "inherit", textDecoration: "none" }}>{s.name}</a></Text>
                  {s.docs && <Text as="a" size="sm" className="link" href={`/components/${s.id}`} aria-label={`${s.name} docs`}>Docs</Text>}
                </div>
                {s.description && <Text size="sm" tone="muted" relaxed>{s.description}</Text>}
              </div>
              {s.body}
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}
