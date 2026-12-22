"use client";

import { useState } from "react";
import { Avatar, Board, BoardColumn, BoardItem, Button, CommandPalette, Composer, DataList, Drawer, Dropdown, Field, HoverCard, Input, Kbd, List, ListItem, ListSection, Modal, Split, Table, Text, TextPair, toast, type Column, type Command, type Option } from "@/components";
import { Checkbox, ColorPicker, DocumentTabs, Inspector, InspectorNumber, InspectorRow, InspectorSection, Pane, Panes, Segmented, Select, Switch, TabPanel, Tree, type DocumentTab } from "@/components";
import type { Props } from "./types";

const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const bool = (v: unknown) => !!v;
const opt = <T,>(v: unknown, d: T) => (v === "" || v === undefined ? d : (v as T));
const people: Option[] = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Margaret Hamilton"].map((n) => ({ value: n.toLowerCase().replace(" ", "-"), label: n, icon: "user" }));

export function ModalDemo({ p }: { p: Props }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={str(p.title)} description={str(p.description) || undefined} size={opt(p.size, "md")} hideClose={bool(p.hideClose)} dismissible={bool(p.dismissible)} footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button variant="fill" color="primary" onClick={() => setOpen(false)}>Send invite</Button></>}>
        <Field label="Email"><Input type="email" placeholder="name@company.com" /></Field>
      </Modal>
    </>
  );
}
type Person = { id: string; name: string; email: string; role: string; commits: number };
const columns: Column<Person>[] = [
  { key: "name", header: "Name", width: 160, sticky: "left", editable: true },
  { key: "email", header: "Email", width: 220, editable: true, mono: true },
  { key: "role", header: "Role", width: 120, editable: true },
  { key: "commits", header: "Commits", width: 110, align: "end", mono: true },
  // width: "auto" measures the widest cell, so the actions column never clips or leaves a gap.
  { key: "actions", header: "", width: "auto", sticky: "right", noMenu: true, render: () => <span className="row"><Button size="sm">Preview</Button><Dropdown size="sm" variant="ghost" icon="more" hideChevron triggerLabel="More" align="right"><ListItem label="Send now" color="primary" /><ListItem label="Delete" danger /></Dropdown></span> },
];
export function TableDemo({ p }: { p: Props }) {
  const [rows, setRows] = useState<Person[]>(people.map((x, i) => ({ id: x.value, name: x.label, email: `${x.value}@example.com`, role: ["Engineer", "Researcher", "Lead"][i % 3], commits: 120 * (i + 1) })));
  // With row anchors, the name cell's hover panel aligns to the row's right edge and opens below the row.
  const cols = bool(p.rowAnchors)
    ? columns.map((c) => (c.key === "name" ? { ...c, editable: false, render: (row: Person, _i: number, { anchor }: { anchor?: string }) => <HoverCard anchor={anchor} side="bottom" align="end" content={<div className="row"><Avatar name={row.name} /><TextPair title={row.name} description={`${row.role} · ${row.commits} commits`} className="grow" /></div>}><a className="link" href="#">{row.name}</a></HoverCard> } : c))
    : columns;
  return <Table columns={cols} rowAnchors={bool(p.rowAnchors)} rows={rows} rowKey={(r) => r.id} editable={bool(p.editable)} selectable={bool(p.selectable)} reorderable={bool(p.reorderable)} resizable={bool(p.resizable)} fill={bool(p.fill)} columnMenu={bool(p.columnMenu)} bordered={bool(p.bordered)} compact={bool(p.compact)} maxHeight={280} onCellChange={(i, key, value) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value } : row)))} />;
}
export function ComposerDemo({ p }: { p: Props }) {
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState(bool(p.attachments) ? [{ id: "f1", type: "image" as const, name: "cup.jpg", url: "https://picsum.photos/seed/cup/160" }, { id: "f2", type: "file" as const, name: "brew-log.csv", size: "4 KB" }] : []);
  return <Composer value={draft} onChange={setDraft} onSubmit={() => setDraft("")} placeholder={str(p.placeholder)} submitLabel={str(p.submitLabel)} expanded={bool(p.expanded)} attachments={files} onRemoveAttachment={(id) => setFiles((f) => f.filter((x) => x.id !== id))} onFiles={() => {}} allowEmpty tools={bool(p.tools) ? <><Button variant="ghost" size="sm" icon="plus" aria-label="Attach" /><Button variant="ghost" size="sm" icon="mic" aria-label="Record" /></> : undefined} />;
}


type Candidate = { id: string; name: string; role: string; age: string; note?: string; accent?: boolean; badge?: string };
const initialColumns: Record<string, Candidate[]> = {
  inbox: [
    { id: "c1", name: "Patricia Sanders", role: "Software Engineer", age: "3d", note: "Asked about day-to-day, team and process.", accent: true, badge: "T" },
    { id: "c2", name: "Dennis Callis", role: "Software Engineer", age: "3d", note: "Asked about role details and comp info.", accent: true, badge: "A" },
    { id: "c3", name: "David Elson", role: "Software Engineer", age: "5d", badge: "G" },
    { id: "c4", name: "Kimberly Mastrangelo", role: "Software Engineer", age: "5d", badge: "a" },
    { id: "c5", name: "Alex Buckmaster", role: "Software Engineer", age: "10d", badge: "S" },
  ],
  interested: [
    { id: "c6", name: "Paula Mora", role: "Software Engineer", age: "3d", note: "Asked about day-to-day, team and process.", accent: true, badge: "P" },
    { id: "c7", name: "Iva Ryan", role: "Software Engineer", age: "5d", badge: "c" },
    { id: "c8", name: "James Hall", role: "Software Engineer", age: "5d", badge: "@" },
  ],
  interviewing: [
    { id: "c9", name: "Kurt Bates", role: "10:30am – 11:00am", age: "5d" },
    { id: "c10", name: "Katie Sims", role: "11:00am – 11:30am", age: "3d", note: "Asked to push meeting to tomorrow.", accent: true },
  ],
  archived: [{ id: "c11", name: "Eddie Lake", role: "Veridian Dynamics", age: "5d" }],
  hired: [],
};

export function BoardDemo({ p }: { p: Props }) {
  const [columns, setColumns] = useState(initialColumns);
  const [selected, setSelected] = useState<string | null>(null);
  const move = (id: string, from: string, to: string) =>
    setColumns((c) => {
      const item = c[from].find((i) => i.id === id);
      if (!item) return c;
      return { ...c, [from]: c[from].filter((i) => i.id !== id), [to]: [...c[to], item] };
    });
  const item = (c: Candidate) => (
    <BoardItem
      key={c.id}
      id={c.id}
      leading={<Avatar name={c.name} size="lg" shape="square" badge={c.badge ? <span className="board-demo__logo">{c.badge}</span> : undefined} />}
      label={c.name}
      description={c.role}
      trailing={<Text size="sm" tone="subtle" className={c.age === "10d" ? "board-demo__late" : undefined}>{c.age}</Text>}
      note={c.note}
      accent={c.accent}
      selected={selected === c.id}
      onClick={() => setSelected(c.id)}
    />
  );
  const more = (
    <Dropdown size="sm" variant="ghost" icon="more" hideChevron triggerLabel="Column actions">
      <ListItem icon="check" label="Mark all as read" />
      <ListItem icon="archive" label="Archive all" />
    </Dropdown>
  );
  const all = Object.values(columns).flat();
  const current = all.find((c) => c.id === selected) ?? null;
  const focusColumn = selected ? (Object.keys(columns).find((k) => columns[k].some((c) => c.id === selected)) ?? null) : null;
  const close = () => setSelected(null);
  return (
    <Split
      onClose={close}
      pane={current ? (
        <div className="stack" style={{ padding: "var(--space-4)", minHeight: "100%", background: "var(--color-raised)" }}>
          <div className="row"><Avatar name={current.name} size="lg" shape="square" /><TextPair size="lg" title={current.name} description={current.role} className="grow" /><Button size="sm" variant="ghost" icon="x" aria-label="Close" onClick={close} /></div>
          {current.note && <Text>{current.note}</Text>}
          <Text tone="muted">Click another card in this column to switch; Escape or the X closes the details.</Text>
        </div>
      ) : null}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", height: "100%" }}>
        {focusColumn && <div><Button variant="ghost" icon="arrowLeft" onClick={close}>All columns</Button></div>}
        <div style={{ flex: 1, minHeight: 0 }}>
    <Board onMove={move} draggable={bool(p.draggable)} focus={focusColumn}>
      <BoardColumn id="inbox" icon="inbox" title="Inbox" count={columns.inbox.length} actions={more} collapsible={bool(p.collapsible)} header={bool(p.header) ? <Input size="sm" icon="search" placeholder="Filter" aria-label="Filter inbox" /> : undefined}>
        <List>{columns.inbox.map(item)}</List>
      </BoardColumn>
      <BoardColumn id="interested" icon="messageSquare" title="Interested" count={columns.interested.length} actions={more} collapsible={bool(p.collapsible)}>
        <List>{columns.interested.map(item)}</List>
      </BoardColumn>
      <BoardColumn id="interviewing" icon="calendar" title="Interviewing" count={columns.interviewing.length} actions={more} collapsible={bool(p.collapsible)}>
        <List>
          <ListSection title="July 15" trailing="Tue">{columns.interviewing.map(item)}</ListSection>
          <ListSection title="Interviewed" trailing={String(columns.archived.length)}>{columns.archived.slice(0, 1).map(item)}</ListSection>
        </List>
      </BoardColumn>
      <BoardColumn id="archived" icon="archive" title="Archived" count={columns.archived.length} collapsible defaultCollapsed>
        <List>{columns.archived.map(item)}</List>
      </BoardColumn>
      <BoardColumn id="hired" icon="userCheck" title="Hired" count={columns.hired.length} collapsible defaultCollapsed>
        <List>{columns.hired.map(item)}</List>
      </BoardColumn>
    </Board>
        </div>
      </div>
    </Split>
  );
}

export function SplitDemo({ p }: { p: Props }) {
  const [open, setOpen] = useState(true);
  const [picked, setPicked] = useState("Patricia Sanders");
  const names = ["Patricia Sanders", "Dennis Callis", "David Elson"];
  return (
    <Split
      storageKey={bool(p.remember) ? "docs-split" : undefined}
      pane={open ? (
        <div className="stack" style={{ padding: "var(--space-4)", minHeight: "100%", background: "var(--color-raised)" }}>
          <div className="row"><TextPair size="lg" title={picked} description="Software Engineer" className="grow" /><Button size="sm" variant="ghost" icon="x" aria-label="Close" onClick={() => setOpen(false)} /></div>
          <Text>Details for {picked}. Drag the divider to resize; double-click it to split evenly.</Text>
        </div>
      ) : null}
    >
      <div className="stack" style={{ padding: "var(--space-4)" }}>
        <div className="row"><TextPair size="lg" title="Candidates" className="grow" /><Button size="sm" onClick={() => setOpen((o) => !o)}>{open ? "Close pane" : "Open pane"}</Button></div>
        <List>
          {names.map((n) => (
            <ListItem key={n} leading={<Avatar name={n} size="sm" />} label={n} description="Software Engineer" selected={open && picked === n} onClick={() => { setPicked(n); setOpen(true); }} />
          ))}
        </List>
      </div>
    </Split>
  );
}

export function DrawerDemo({ p }: { p: Props }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer open={open} onClose={() => setOpen(false)} side={opt(p.side, "right")} size={opt(p.size, "md")} title={str(p.title)} description={str(p.description) || undefined} footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Close</Button><Button variant="fill" color="primary" onClick={() => setOpen(false)}>Edit</Button></>}>
        <DataList items={[{ label: "Owner", value: "Ada Lovelace" }, { label: "Created", value: "March 2, 2021" }, { label: "Plan", value: "Team" }, { label: "Seats", value: "12 of 20" }]} />
      </Drawer>
    </>
  );
}

const say = (title: string) => () => toast({ title });
export const demoCommands: Command[] = [
  { id: "new", label: "New document", icon: "plus", shortcut: ["⌘", "N"], group: "Actions", onSelect: say("New document") },
  { id: "invite", label: "Invite teammates", icon: "users", group: "Actions", keywords: ["share", "member"], onSelect: say("Invite teammates") },
  { id: "archive", label: "Archive", icon: "archive", shortcut: ["⌘", "E"], group: "Actions", onSelect: say("Archived") },
  { id: "inbox", label: "Go to inbox", icon: "inbox", shortcut: ["G", "I"], group: "Navigation", onSelect: say("Inbox") },
  { id: "settings", label: "Open settings", icon: "settings", shortcut: ["⌘", ","], group: "Navigation", keywords: ["preferences"], onSelect: say("Settings") },
  { id: "theme", label: "Switch theme", icon: "moon", group: "Preferences", keywords: ["dark", "light", "appearance"], onSelect: say("Theme switched") },
  { id: "logout", label: "Log out", icon: "logOut", group: "Preferences", onSelect: say("Logged out") },
];
export function CommandPaletteDemo({ p }: { p: Props }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} trailing={<Kbd keys={["⌘", "K"]} />}>Search commands</Button>
      <CommandPalette open={open} onClose={() => setOpen(false)} onOpen={bool(p.hotkey) ? () => setOpen(true) : undefined} placeholder={str(p.placeholder)} commands={demoCommands} />
    </>
  );
}

const initialDocs: DocumentTab[] = [
  { value: "button", label: "Button.tsx", icon: "fileCode", title: "src/components/Button.tsx" },
  { value: "tokens", label: "tokens.css", icon: "fileType", title: "public/tokens.css", dirty: true },
  { value: "readme", label: "README.md", icon: "fileText", title: "README.md" },
  { value: "usage", label: "USAGE.md", icon: "fileText", title: "USAGE.md", dirty: true },
];
export function DocumentTabsDemo({ p }: { p: Props }) {
  const [items, setItems] = useState(initialDocs);
  const [active, setActive] = useState("tokens");
  const [count, setCount] = useState(1);
  const close = (v: string) => {
    const i = items.findIndex((t) => t.value === v);
    const next = items.filter((t) => t.value !== v);
    setItems(next);
    if (v === active) setActive((next[i] ?? next[i - 1])?.value ?? "");
  };
  const add = () => {
    const value = `untitled-${count}`;
    setItems([...items, { value, label: `Untitled-${count}`, icon: "file" }]);
    setActive(value);
    setCount(count + 1);
  };
  const current = items.find((t) => t.value === active);
  return (
    <div style={{ width: "100%", border: "var(--border-width) solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden", background: "var(--color-bg)" }}>
      <DocumentTabs
        id="docs-editor"
        aria-label="Open files"
        items={items}
        value={active}
        onChange={setActive}
        onClose={bool(p.closable) ? close : undefined}
        onReorder={bool(p.reorderable) ? (order) => setItems(order.map((v) => items.find((t) => t.value === v)!)) : undefined}
        onAdd={bool(p.addButton) ? add : undefined}
      />
      {current ? (
        <TabPanel tabsId="docs-editor" value={current.value} style={{ padding: "var(--space-4)", minHeight: 96 }}>
          <Text tone="muted">{current.title ?? current.label}{current.dirty ? " · unsaved changes" : ""}</Text>
        </TabPanel>
      ) : (
        <div style={{ padding: "var(--space-4)", minHeight: 96 }}><Text tone="muted">No open files</Text></div>
      )}
    </div>
  );
}

export function InspectorDemo({ p }: { p: Props }) {
  const mixed = bool(p.mixed);
  const [frame, setFrame] = useState({ x: 120, y: 48, w: 320, h: 200, r: 0, radius: 8 });
  const [opacity, setOpacity] = useState(100);
  const set = (k: keyof typeof frame) => (v: number) => setFrame((f) => ({ ...f, [k]: v }));
  return (
    <Inspector aria-label="Properties" className="inspector-demo">
      <InspectorSection title={mixed ? "3 layers" : "Frame"} actions={<Button size="sm" variant="ghost" icon="more" aria-label="Frame options" />}>
        <InspectorRow label="Position">
          <InspectorNumber label="X" value={frame.x} onChange={set("x")} mixed={mixed} />
          <InspectorNumber label="Y" value={frame.y} onChange={set("y")} />
        </InspectorRow>
        <InspectorRow label="Size">
          <InspectorNumber label="W" value={frame.w} onChange={set("w")} min={0} mixed={mixed} />
          <InspectorNumber label="H" value={frame.h} onChange={set("h")} min={0} />
        </InspectorRow>
        <InspectorRow label="Rotation">
          <InspectorNumber icon="rotateCw" aria-label="Rotation" value={frame.r} onChange={set("r")} unit="°" min={-360} max={360} />
          <InspectorNumber icon="squareRoundCorner" aria-label="Corner radius" value={frame.radius} onChange={set("radius")} min={0} />
        </InspectorRow>
        <InspectorRow label="Align">
          <Segmented size="sm" block aria-label="Align" defaultValue="left" items={[{ value: "left", icon: "alignLeft", title: "Left" }, { value: "center", icon: "alignCenter", title: "Center" }, { value: "right", icon: "alignRight", title: "Right" }]} />
        </InspectorRow>
      </InspectorSection>
      <InspectorSection title="Layer">
        <InspectorRow label="Blend">
          <Select size="sm" placeholder={mixed ? "Mixed" : undefined} defaultValue={mixed ? "" : "normal"} options={["normal", "multiply", "screen", "overlay"].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))} />
        </InspectorRow>
        <InspectorRow label="Opacity">
          <InspectorNumber icon="blend" aria-label="Opacity" value={opacity} onChange={setOpacity} min={0} max={100} unit="%" />
        </InspectorRow>
        <InspectorRow label="Visible">
          <div><Switch size="sm" defaultChecked aria-label="Visible" /></div>
        </InspectorRow>
        <InspectorRow label="Clip">
          <div><Checkbox size="sm" indeterminate={mixed} defaultChecked={!mixed} aria-label="Clip content" /></div>
        </InspectorRow>
      </InspectorSection>
      <InspectorSection title="Fill" actions={<Button size="sm" variant="ghost" icon="plus" aria-label="Add fill" />}>
        <InspectorRow>
          <ColorPicker size="sm" defaultValue={{ h: 226, s: 100, l: 59, a: 100 }} />
        </InspectorRow>
      </InspectorSection>
      <InspectorSection title="Export" defaultOpen={false} actions={<Button size="sm" variant="ghost" icon="plus" aria-label="Add export" />} />
    </Inspector>
  );
}

const panesFiles = [
  { id: "src", label: "src", icon: "folder" as const, children: [{ id: "app", label: "App.tsx", icon: "fileCode" as const }, { id: "panes", label: "Panes.tsx", icon: "fileCode" as const }] },
  { id: "readme", label: "README.md", icon: "fileText" as const },
];
export function PanesDemo({ p }: { p: Props }) {
  const [sidebar, setSidebar] = useState(false);
  const pad = { padding: "var(--space-3)" };
  return (
    <div className="split-demo" style={{ display: "flex", flexDirection: "column", width: "100%", background: "var(--color-bg)" }}>
      <div className="row" style={{ ...pad, borderBottom: "var(--border-width) solid var(--color-border)" }}>
        <Button size="sm" variant="ghost" icon="panelLeft" aria-label={sidebar ? "Show sidebar" : "Hide sidebar"} aria-pressed={!sidebar} onClick={() => setSidebar(!sidebar)} />
        <Text size="sm" tone="muted">Drag or focus a divider and use the arrows; Enter collapses</Text>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <Panes storageKey={bool(p.remember) ? "docs-panes" : undefined}>
          <Pane id="files" label="Files" defaultSize={26} min={140} max={320} collapsible collapsed={sidebar} onCollapsedChange={setSidebar}>
            <div style={pad}><Tree aria-label="Files" items={panesFiles} defaultExpanded={["src"]} defaultSelected="panes" /></div>
          </Pane>
          <Pane id="main" label="Editor" min={200}>
            {bool(p.nested) ? (
              <Panes direction="vertical">
                <Pane id="code" label="Code" min={80}><div style={pad}><Text>Editor</Text></div></Pane>
                <Pane id="terminal" label="Terminal" defaultSize={35} min={60} collapsible><div style={pad}><Text tone="muted" size="sm">Terminal</Text></div></Pane>
              </Panes>
            ) : (
              <div style={pad}><Text>Editor</Text></div>
            )}
          </Pane>
          <Pane id="inspector" label="Inspector" defaultSize={26} min={160} max={360} collapsible>
            <div style={pad}><Text tone="muted" size="sm">Inspector</Text></div>
          </Pane>
        </Panes>
      </div>
    </div>
  );
}
