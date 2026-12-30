"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Checkbox, ColorPicker, NumberInput, DocumentTabs, Inspector, InspectorRow, InspectorSection, Pane, Panes, Segmented, Select, TabPanel, Tree, type DocumentTab } from "@/components";
import { Avatar, Board, BoardColumn, BoardItem, Button, CommandPalette, Composer, CopyButton, DataList, Drawer, Dropdown, Field, HoverCard, Input, Kbd, List, ListItem, ListSection, Modal, Pagination, Split, Table, Text, TextPair, toast, type Column, type Command, type Option } from "@/components";
import { Attachment, AttachmentList, Badge, type AttachmentData, Card, MemberList, NotificationCenter, SideNav, type ActivityEvent, type Member, type NotificationItem } from "@/components";
import { Chat, Cite, Markdown, type ChatMessage, type ComposerMention, type ReactionData } from "@/components";
import { InfiniteScroll, MailCompose } from "@/components";
import { AppShell, Calendar, Progress, FilterBar, StatTile, Switch, type Filter, type FilterField } from "@/components";
import type { Props } from "./types";
import { Icon, PhoneInput, phoneValidity, SortableList, QuantityStepper, EventCalendar, ToggleButton, AvatarGroup, DatePicker, DateRangePicker, dateRangePresets, type PartialDateRange, Toaster, type IconName, type CalendarEvent, type CalendarEventInfo, type CalendarRange, type CalendarView } from "@/components";
import { Marquee } from "@/components";
import { cropImage, DropZone, ImageCropper, type CropArea } from "@/components";
import { Timeline, type TimelineGroup, type TimelineItem, type TimelineView } from "@/components";
import { ConfirmDialog, Confirmer, Toolbar, ToolbarGroup, Tour, confirm, type TourStep } from "@/components";
// The panel alone, for the still picture on the home page; not in the package index.
import { TourPanel } from "@/components/Tour";
import { addDays, localeWeekStart, startOfDay, weekDays } from "@/components/dates";

const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const bool = (v: unknown) => !!v;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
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
/** Nothing closes the dialog while it saves. */
export function ModalSavingDemo() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); setOpen(false); }, 3000);
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit name</Button>
      <Modal open={open} onClose={() => setOpen(false)} preventClose={saving} title="Edit name" footer={<Button variant="fill" color="primary" disabled={saving} focusableWhenDisabled onClick={save}>{saving ? "Saving…" : "Save"}</Button>}>
        <Field label="Name"><Input defaultValue="Ada Lovelace" /></Field>
      </Modal>
    </>
  );
}
/** Approving removes the button that opened the dialog, so focus goes to the heading. */
export function ModalApproveDemo() {
  const [open, setOpen] = useState(false);
  const [approved, setApproved] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <div className="stack stack--tight">
      <h3 ref={heading} tabIndex={-1} className="text-pair__title">Order 1042</h3>
      <div>{approved ? <Badge color="success">Approved</Badge> : <Button onClick={() => setOpen(true)}>Approve</Button>}</div>
      <Modal open={open} onClose={() => setOpen(false)} returnFocus={heading} size="sm" title="Approve this order?" description="The customer gets an email." footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button variant="fill" color="primary" onClick={() => { setApproved(true); setOpen(false); }}>Approve</Button></>} />
    </div>
  );
}
/** Removing a filter removes its button, so focus goes to the "Add filter" trigger. */
export function DropdownFocusDemo() {
  const [filters, setFilters] = useState(["Open", "Assigned to me"]);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className="row">
      {filters.map((f) => (
        <Button key={f} variant="flat" trailingIcon="x" aria-label={`Remove ${f}`} onClick={() => { setFilters((all) => all.filter((x) => x !== f)); trigger.current?.focus(); }}>{f}</Button>
      ))}
      <Dropdown label="Add filter" triggerRef={trigger}>
        {["Open", "Assigned to me", "Overdue"].map((f) => <ListItem key={f} label={f} onClick={() => setFilters((all) => (all.includes(f) ? all : [...all, f]))} />)}
      </Dropdown>
    </div>
  );
}
/** "Move up" is disabled once its item reaches the top, and keeps focus. */
export function MoveUpDemo() {
  const [items, setItems] = useState(["Soup", "Salad", "Coffee"]);
  const moveUp = (i: number) => setItems((all) => [...all.slice(0, i - 1), all[i], all[i - 1], ...all.slice(i + 1)]);
  return (
    <div className="stack stack--tight" style={{ width: 260 }}>
      {items.map((item, i) => (
        <div key={item} className="row">
          <Text className="grow">{item}</Text>
          <Button size="sm" icon="arrowUp" disabled={i === 0} focusableWhenDisabled aria-label={`Move ${item} up`} onClick={() => moveUp(i)}>Move up</Button>
        </div>
      ))}
    </div>
  );
}
export function ConfirmDialogDemo({ p }: { p: Props }) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState("");
  const options = { title: str(p.title), description: str(p.description) || undefined, confirmLabel: str(p.confirmLabel) || undefined, cancelLabel: str(p.cancelLabel) || undefined, danger: bool(p.danger), requireText: str(p.requireText) || undefined };
  const answer = (confirmed: boolean) => {
    setOpen(false);
    setResult(confirmed ? "Confirmed" : "Cancelled");
  };
  return (
    <div className="row" style={{ justifyContent: "center" }}>
      {p.helper ? (
        <>
          <Button onClick={async () => setResult(`confirm() returned ${await confirm(options)}`)}>Ask with confirm()</Button>
          <Confirmer />
        </>
      ) : (
        <>
          <Button onClick={() => setOpen(true)}>Open dialog</Button>
          <ConfirmDialog {...options} open={open} onConfirm={() => answer(true)} onCancel={() => answer(false)} />
        </>
      )}
      <Text as="span" size="sm" tone="muted" role="status">{result}</Text>
    </div>
  );
}

/** A small app to walk through: targets by selector and by ref. */
export function TourDemo({ p }: { p: Props }) {
  const [open, setOpen] = useState(false);
  const publish = useRef<HTMLButtonElement>(null);
  const steps: TourStep[] = [
    { target: ".tour-demo__toolbar", title: "Format as you write", description: "Alignment and lists live here. Select some text first.", placement: opt(p.placement, "bottom") as TourStep["placement"] },
    { target: "#tour-demo-drafts", title: "Pick up a draft", description: "Anything you have not published yet waits in Drafts.", placement: "right" },
    { target: publish, title: "Share it", description: "Publish when it is ready. You can still edit it afterwards.", placement: "top" },
  ];
  return (
    <div className="stack">
      <Card>
        <div className="tour-demo">
          <List size="sm">
            <ListItem icon="inbox" label="Inbox" />
            <ListItem icon="fileText" label="Drafts" id="tour-demo-drafts" />
            <ListItem icon="archive" label="Archive" />
          </List>
          <div className="stack">
            <Toolbar aria-label="Formatting" className="tour-demo__toolbar">
              <ToolbarGroup>
                <ToggleButton variant="ghost" icon="alignLeft" aria-label="Align left" />
                <ToggleButton variant="ghost" icon="alignCenter" aria-label="Align center" />
                <ToggleButton variant="ghost" icon="alignRight" aria-label="Align right" />
              </ToolbarGroup>
            </Toolbar>
            <TextPair title="Field notes" description="The kettle was still warm when we got back." />
            <div><Button ref={publish} variant="fill">Publish</Button></div>
          </div>
        </div>
      </Card>
      <div className="row" style={{ justifyContent: "center" }}>
        <Button variant="fill" color="primary" onClick={() => setOpen(true)}>Start tour</Button>
      </div>
      <Tour steps={steps} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
/** One step as a still picture: nothing in it takes focus or clicks. */
export function TourStill() {
  return (
    <div className="tour-still" inert>
      <span className="tour-still__target"><Button variant="fill">Publish</Button></span>
      <TourPanel className="tour-still__panel" title="Share it" description="Publish when it is ready. You can still edit it afterwards." index={1} count={3} />
    </div>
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
const marqueePhoto = (name: string, alt: string) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img key={name} src={`/images/${name}.jpg`} alt={alt} style={{ borderRadius: "var(--radius)" }} />
);
/** Three columns of photos in a dark hero, the middle one against the others, paused together by one button. */
export function MarqueeColumnsDemo({ p }: { p: Props }) {
  const [paused, setPaused] = useState(bool(p.paused));
  const down = p.direction === "down" || p.direction === "right";
  const fjord = marqueePhoto("fjord", "A fjord between steep cliffs");
  const valley = marqueePhoto("valley", "Granite cliffs over a pine forest");
  const pug = marqueePhoto("pug", "A pug wrapped in a striped blanket");
  const strawberries = marqueePhoto("strawberries", "Rows of ripe strawberries");
  const video = <video key="video" src="/media/sample-video.mp4" poster="/media/sample-video-poster.jpg" aria-label="Sample video" autoPlay muted loop playsInline style={{ borderRadius: "var(--radius)" }} />;
  return (
    <div className="stack" style={{ width: "100%" }}>
      <div className="row"><ToggleButton icon="pause" pressed={paused} onPressedChange={setPaused}>Pause motion</ToggleButton></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "var(--space-4)", height: 480, paddingInline: "var(--space-4)", borderRadius: "var(--radius-lg)", background: "hsl(230 25% 10%)" }}>
        {[[fjord, pug, strawberries], [video, valley, fjord], [strawberries, valley, pug]].map((items, i) => (
          <Marquee key={i} orientation="vertical" direction={(i === 1) !== down ? "down" : "up"} speed={num(p.speed, 50)} gap="var(--space-4)" fade={bool(p.fade)} paused={paused} aria-label={`Photos, column ${i + 1}`}>{items}</Marquee>
        ))}
      </div>
    </div>
  );
}
export function TableDemo({ p }: { p: Props }) {
  const [rows, setRows] = useState<Person[]>(people.map((x, i) => ({ id: x.value, name: x.label, email: `${x.value}@example.com`, role: ["Engineer", "Researcher", "Lead"][i % 3], commits: 120 * (i + 1) })));
  // With row anchors, the name cell's hover panel aligns to the row's right edge and opens below the row.
  const cols = bool(p.rowAnchors)
    ? columns.map((c) => (c.key === "name" ? { ...c, editable: false, render: (row: Person, _i: number, { anchor }: { anchor?: string }) => <HoverCard anchor={anchor} side="bottom" align="end" content={<TextPair leading={<Avatar name={row.name} />} title={row.name} description={`${row.role} · ${row.commits} commits`} />}><a className="link" href="#">{row.name}</a></HoverCard> } : c))
    : columns;
  return <Table layout={opt(p.layout, "fixed")} columns={cols} rowAnchors={bool(p.rowAnchors)} rows={rows} rowKey={(r) => r.id} editable={bool(p.editable)} selectable={bool(p.selectable)} reorderable={bool(p.reorderable)} resizable={bool(p.resizable)} fill={bool(p.fill)} columnMenu={bool(p.columnMenu)} bordered={bool(p.bordered)} compact={bool(p.compact)} spacious={bool(p.spacious)} plain={bool(p.plain)} stack={bool(p.stack)} printable={bool(p.printable)} maxHeight={280} onCellChange={(i, key, value) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value } : row)))} />;
}
export const mentionPeople: ComposerMention = { trigger: "@", items: people };
const commands: Option[] = [
  { value: "summarize", label: "summarize", description: "Sum up the conversation so far", icon: "fileText" },
  { value: "translate", label: "translate", description: "Translate the last message", icon: "globe" },
  { value: "clear", label: "clear", description: "Empty the draft", icon: "trash" },
];
export function ComposerDemo({ p }: { p: Props }) {
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState(bool(p.attachments) ? [{ id: "f1", type: "image" as const, name: "cup.jpg", url: "https://picsum.photos/seed/cup/160" }, { id: "f2", type: "file" as const, name: "brew-log.csv", size: "4 KB" }] : []);
  return <Composer value={draft} onChange={setDraft} onSubmit={() => setDraft("")} placeholder={str(p.placeholder)} submitLabel={str(p.submitLabel)} expanded={bool(p.expanded)} attachments={files} onRemoveAttachment={(id) => setFiles((f) => f.filter((x) => x.id !== id))} onReorderAttachments={(ids) => setFiles((f) => ids.map((id) => f.find((x) => x.id === id)!))} onFiles={() => {}} allowEmpty mentions={bool(p.mentions) ? [mentionPeople, { trigger: "/", items: commands, onSelect: (c) => { if (c.value === "clear") setDraft(""); } }] : undefined} tools={bool(p.tools) ? <><Button variant="ghost" size="sm" icon="plus" aria-label="Attach" /><Button variant="ghost" size="sm" icon="mic" aria-label="Record" /></> : undefined} />;
}


const sampleAttachments: AttachmentData[] = [
  { id: "a1", type: "image", name: "hands.jpg", url: "https://picsum.photos/seed/hands/160" },
  { id: "a2", type: "file", name: "brew-log.csv", size: "4 KB" },
  { id: "a3", type: "image", name: "sea.jpg", url: "https://picsum.photos/seed/sea/160" },
  { id: "a4", type: "file", name: "pour-over-recipe.pdf", size: "120 KB" },
  { id: "a5", type: "image", name: "cup.jpg", url: "https://picsum.photos/seed/cup/160" },
  { id: "a6", type: "file", name: "grinder-settings.md", size: "2 KB" },
];
// Simulated upload: numeric progress climbs every 250ms and clears at 100.
const tickUploads = (xs: AttachmentData[]) => xs.map((a) => (typeof a.uploading !== "number" || a.error ? a : a.uploading >= 100 ? { ...a, uploading: undefined } : { ...a, uploading: Math.min(100, a.uploading + 6 + Math.random() * 14) }));
export function AttachmentListDemo({ p }: { p: Props }) {
  // Uploading: the first spins (size unknown), the second fills a ring.
  // Failed: the last one shows an error; retrying restarts its upload.
  const [items, setItems] = useState(() => sampleAttachments.slice(0, num(p.count, 3)).map((a, i, all): AttachmentData => (bool(p.uploading) && i < 2 ? { ...a, uploading: i === 0 ? true : 0 } : bool(p.failed) && i === all.length - 1 ? { ...a, error: "Upload failed" } : a)));
  const anyProgress = items.some((a) => typeof a.uploading === "number");
  useEffect(() => {
    if (!anyProgress) return;
    const t = setInterval(() => setItems(tickUploads), 250);
    return () => clearInterval(t);
  }, [anyProgress]);
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="stack stack--tight" style={{ width: "100%", maxWidth: p.layout === "scroll" ? 280 : 360 }}>
      <AttachmentList
        attachments={items}
        size={opt(p.size, "md")}
        layout={opt(p.layout, "wrap")}
        onRemove={bool(p.removable) ? (id) => setItems((xs) => xs.filter((x) => x.id !== id)) : undefined}
        onReorder={bool(p.reorderable) ? (ids) => setItems((xs) => ids.map((id) => xs.find((x) => x.id === id)!)) : undefined}
        onClick={bool(p.clickable) ? (a) => setOpened(a.name) : undefined}
        onRetry={(id) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, error: undefined, uploading: 0 } : x)))}
      />
      {opened && <Text size="sm" tone="muted">Opened {opened}</Text>}
    </div>
  );
}

const sortableSettings = [
  { id: "general", icon: "settings", title: "General", description: "Name, language and time zone" },
  { id: "billing", icon: "creditCard", title: "Billing", description: "Plan, invoices and payment method" },
  { id: "members", icon: "users", title: "Members", description: "Invites, roles and access" },
  { id: "notifications", icon: "bell", title: "Notifications", description: "Email, push and digests" },
  { id: "security", icon: "lock", title: "Security", description: "Password, sessions and passkeys" },
] satisfies { id: string; icon: IconName; title: string; description: string }[];
export function SortableListDemo({ p }: { p: Props }) {
  const [items, setItems] = useState(sortableSettings);
  const cards = p.example === "cards";
  const list = (
    <SortableList
      aria-label="Settings sections"
      items={items}
      getId={(s) => s.id}
      getLabel={(s) => s.title}
      onReorder={setItems}
      handle={bool(p.handle)}
      moveButtons={bool(p.moveButtons)}
      renderItem={(s, { handleProps, moveButtons }) => {
        const row = (
          <div className="row" style={{ flexWrap: "nowrap", gap: "var(--space-1)" }}>
            {bool(p.handle) && <Button {...handleProps} />}
            {cards ? <TextPair title={s.title} description={s.description} leading={<Icon name={s.icon} />} className="grow" /> : <ListItem icon={s.icon} label={s.title} description={s.description} />}
            {moveButtons}
          </div>
        );
        return cards ? <Card size="sm">{row}</Card> : row;
      }}
    />
  );
  return <div style={{ width: "100%", maxWidth: 360 }}>{cards ? list : <List bordered>{list}</List>}</div>;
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
          <div className="row"><TextPair size="lg" leading={<Avatar name={current.name} shape="square" />} title={current.name} description={current.role} className="grow" /><Button size="sm" variant="ghost" icon="x" aria-label="Close" onClick={close} /></div>
          {current.note && <Text>{current.note}</Text>}
          <Text tone="muted">Click another card in this column to switch; Escape or the X closes the details.</Text>
        </div>
      ) : null}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", height: "100%", paddingInlineEnd: current ? "var(--layout-gap)" : undefined }}>
        {focusColumn && <div style={{ width: "100%", maxWidth: 480, marginInline: "auto" }}><Button variant="ghost" icon="arrowLeft" onClick={close}>All columns</Button></div>}
        <div style={{ flex: 1, minHeight: 0 }}>
    <Board onMove={move} draggable={bool(p.draggable)} focus={focusColumn} focusWidth={480}>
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
          <div className="row"><TextPair size="lg" title={picked} description="Software Engineer" className="grow" /><Button size="sm" variant="ghost" icon="x" aria-label="Close" onClick={() => setOpen(false)} style={{ marginInlineEnd: "calc((var(--icon-size) - var(--button-height)) / 2)" }} /></div>
          <Text>Details for {picked}. Drag the divider to resize; double-click it to split evenly.</Text>
        </div>
      ) : null}
    >
      <div className="stack" style={{ padding: "var(--space-4)" }}>
        <div className="row"><TextPair size="lg" title="Candidates" className="grow" /><Button size="sm" onClick={() => setOpen((o) => !o)}>{open ? "Close pane" : "Open pane"}</Button></div>
        <List bleed>
          {names.map((n) => (
            <ListItem key={n} leading={<Avatar name={n} size="sm" />} label={n} description="Software Engineer" selected={open && picked === n} onClick={() => { setPicked(n); setOpen(true); }} />
          ))}
        </List>
      </div>
    </Split>
  );
}

/** The product card recipe, with the code beside it: change both together. */
export function ProductCardDemo() {
  const [qty, setQty] = useState(0);
  return (
    <Card
      style={{ width: "100%", maxWidth: 320 }}
      footer={
        <div className="row grow">
          <Text as="span" weight="bold" numeric className="grow">€9.50</Text>
          <QuantityStepper itemLabel="Strawberry jam" value={qty} onValueChange={setQty} max={12} />
        </div>
      }
    >
      <div className="stack stack--tight">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/strawberries.jpg" alt="Rows of ripe strawberries" style={{ display: "block", width: "100%", aspectRatio: "3 / 2", objectFit: "cover", borderRadius: "var(--radius)" }} />
        <TextPair title="Strawberry jam" description="Whole berries, half the sugar. 340 g." />
        <div className="row"><Badge color="success">In season</Badge><Badge>Vegan</Badge></div>
      </div>
    </Card>
  );
}
export const productCardCode = `"use client";

import { useState } from "react";
import { Badge, Card, QuantityStepper, Text, TextPair } from "uizg";

export function ProductCard() {
  const [qty, setQty] = useState(0);
  return (
    <Card
      footer={
        <div className="row grow">
          <Text as="span" weight="bold" numeric className="grow">€9.50</Text>
          <QuantityStepper itemLabel="Strawberry jam" value={qty} onValueChange={setQty} max={12} />
        </div>
      }
    >
      <div className="stack stack--tight">
        <img
          src="/images/strawberries.jpg"
          alt="Rows of ripe strawberries"
          style={{ display: "block", width: "100%", aspectRatio: "3 / 2", objectFit: "cover", borderRadius: "var(--radius)" }}
        />
        <TextPair title="Strawberry jam" description="Whole berries, half the sugar. 340 g." />
        <div className="row">
          <Badge color="success">In season</Badge>
          <Badge>Vegan</Badge>
        </div>
      </div>
    </Card>
  );
}`;

/** A toast from the page, or from inside an open Drawer. */
export function ToastDemo({ p }: { p: Props }) {
  const [open, setOpen] = useState(false);
  const show = () => toast({ title: str(p.title), description: str(p.description) || undefined, color: opt(p.color, "default") as never, icon: opt(p.icon, undefined) as never, mode: opt(p.mode, "temporary") as never, dismissible: bool(p.dismissible) });
  return (
    <div className="row" style={{ justifyContent: "center" }}>
      {bool(p.drawer) ? <Button onClick={() => setOpen(true)}>Open drawer</Button> : <Button onClick={show}>Show toast</Button>}
      <Button variant="ghost" onClick={() => toast.clear()}>Clear all</Button>
      <Drawer open={open} onClose={() => setOpen(false)} size="sm" title="Delivery address" footer={<><Button onClick={show}>Save</Button><Button variant="fill" color="primary" onClick={() => { setOpen(false); show(); }}>Save and close</Button></>}>
        <div className="stack"><Field label="Street"><Input defaultValue="418 Alder Street" /></Field><Field label="City"><Input defaultValue="Portland" /></Field></div>
      </Drawer>
      <Toaster position={opt(p.position, "bottom-center") as never} />
    </div>
  );
}

export function DrawerDemo({ p }: { p: Props }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer open={open} onClose={() => setOpen(false)} side={opt(p.side, "right")} size={opt(p.size, "md")} resizable={bool(p.resizable)} inset={bool(p.inset)} title={str(p.title) || undefined} description={str(p.description) || undefined}
        header={bool(p.header) ? <TextPair leading={<Avatar name={str(p.title) || "Acme Inc."} shape="square" />} title={str(p.title) || "Acme Inc."} description="Team plan" /> : undefined}
        footer={bool(p.footer) ? <><Button variant="ghost" onClick={() => setOpen(false)}>Close</Button><Button variant="fill" color="primary" onClick={() => setOpen(false)}>Edit</Button></> : undefined}>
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
    <div style={{ width: "100%", border: "var(--border-width) solid var(--color-border)", borderRadius: "min(var(--radius-lg), var(--radius-max))", overflow: "hidden", background: "var(--color-bg)" }}>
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

export function PaginationDemo({ p }: { p: Props }) {
  const [page, setPage] = useState(1);
  const total = typeof p.total === "number" ? p.total : 340;
  return <Pagination page={page} onPageChange={setPage} total={total} pageSize={20} variant={opt(p.variant, "full")} siblings={typeof p.siblings === "number" ? p.siblings : 1} size={opt(p.size, "sm")} />;
}

const isWeekend = (d: Date) => d.getDay() % 6 === 0 && "We are closed on weekends";
/** DatePicker with editable, showing its message in the Field. */
export function DateFieldDemo({ p }: { p: Props }) {
  const [date, setDate] = useState<Date | null>(() => (bool(p.value) ? new Date(new Date().setHours(14, 30, 0, 0)) : null));
  const [error, setError] = useState<string>();
  const placeholder = str(p.placeholder);
  return (
    <Field label="Due date" error={!!error} hint={error ?? "Type it or pick it."}>
      <DatePicker editable required={bool(p.required)} value={date} onChange={(d, { message }) => { setDate(d); setError(message); }} time={bool(p.time)} placeholder={placeholder.startsWith("Pick a") ? undefined : placeholder} size={opt(p.size, "md")} locale={str(p.locale) || undefined} isDateDisabled={bool(p.disableWeekends) ? isWeekend : undefined} block={bool(p.block)} disabled={bool(p.disabled)} />
    </Field>
  );
}

/** DateRangePicker with editable, showing its messages under each end. */
export function DateRangeFieldDemo({ p }: { p: Props }) {
  const [range, setRange] = useState<PartialDateRange | null>(() => (bool(p.value) ? dateRangePresets[1].range() : null));
  const [errors, setErrors] = useState<{ start?: string; end?: string }>({});
  return (
    <Field label="Period">
      <DateRangePicker editable required={bool(p.required)} value={range} errors={errors} onChange={(r, { start, end }) => { setRange(r); setErrors({ start: start.message, end: end.message }); }} presets={bool(p.presets) ? dateRangePresets : undefined} months={num(p.months, 2)} size={opt(p.size, "md")} locale={str(p.locale) || undefined} block={bool(p.block)} disabled={bool(p.disabled)} />
    </Field>
  );
}

export function PhoneInputDemo({ p }: { p: Props }) {
  const [value, setValue] = useState(str(p.value));
  // Not while the number is still being typed: only once the field is left.
  const [checked, setChecked] = useState(!!value);
  const problem = checked ? phoneValidity(value) : null;
  return (
    <Field label="Phone number" error={!!problem} hint={problem ? `This number is ${problem === "too-long" ? "too long" : "too short"}.` : "We only call about your order."}>
      <PhoneInput value={value} onChange={(v) => { setValue(v); setChecked(false); }} onBlur={() => setChecked(true)} defaultCountry={opt(p.defaultCountry, "US")} size={opt(p.size, "md")} disabled={bool(p.disabled)} />
    </Field>
  );
}

/* People and activity: ActivityFeed, NotificationCenter, MemberList. */
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000);
export const demoActivity: ActivityEvent[] = [
  { id: "1", actor: { name: "Ada Lovelace" }, verb: "commented on", target: <a className="link" href="#">Onboarding redesign</a>, time: ago(12), content: <Card size="sm"><Text size="sm">Looks great. Can we keep the progress bar on the last step too?</Text></Card> },
  { id: "2", icon: "arrowRight", color: "primary", actor: { name: "Grace Hopper" }, verb: "moved", target: <><a className="link" href="#">Billing page</a> to <Badge variant="flat" color="primary">In review</Badge></>, time: ago(95) },
  { id: "3", actor: { name: "Alan Turing" }, verb: "attached 2 files to", target: <a className="link" href="#">Q3 report</a>, time: ago(60 * 26), content: <div className="row"><Attachment attachment={{ id: "a", type: "file", name: "forecast.xlsx", size: "84 KB" }} size="sm" /><Attachment attachment={{ id: "b", type: "file", name: "summary.pdf", size: "1.2 MB" }} size="sm" /></div> },
  { id: "4", icon: "checkCircle", color: "success", verb: "Deploy to production succeeded", time: ago(60 * 28) },
  { id: "5", actor: { name: "Katherine Johnson" }, verb: "renamed the project", target: <><del>Atlas</del> → <strong>Atlas 2</strong></>, time: ago(60 * 24 * 4) },
];

export const demoNotifications: NotificationItem[] = [
  { id: "1", actor: { name: "Ada Lovelace" }, title: <><strong>Ada Lovelace</strong> mentioned you in <strong>Onboarding redesign</strong></>, description: "@corina can you check the copy on step two?", time: ago(4) },
  { id: "2", actor: { name: "Grace Hopper" }, title: <><strong>Grace Hopper</strong> invited you to <strong>Globex</strong></>, time: ago(80) },
  { id: "3", icon: "alertTriangle", title: <><strong>Storage</strong> is 92% full</>, description: "Upgrade your plan or remove old files.", time: ago(60 * 5), read: true },
  { id: "4", actor: { name: "Alan Turing" }, title: <><strong>Alan Turing</strong> replied to your comment</>, description: "Agreed, let's ship it on Monday.", time: ago(60 * 30), read: true },
];
export function NotificationCenterDemo({ p }: { p: Props }) {
  const [items, setItems] = useState(bool(p.empty) ? [] : demoNotifications);
  return (
    <NotificationCenter
      notifications={items}
      defaultFilter={opt(p.defaultFilter, "all")}
      onSelect={(n) => toast({ title: "Opened notification", description: typeof n.description === "string" ? n.description : undefined })}
      onReadChange={(id, read) => setItems((all) => all.map((n) => (n.id === id ? { ...n, read } : n)))}
      onReadAll={() => setItems((all) => all.map((n) => ({ ...n, read: true })))}
      onDismiss={bool(p.dismissible) ? (id) => setItems((all) => all.filter((n) => n.id !== id)) : undefined}
      align={opt(p.align, "end")}
    />
  );
}

export const demoRoles = [{ value: "owner", label: "Owner" }, { value: "admin", label: "Admin" }, { value: "member", label: "Member" }];
const demoMembers: Member[] = [
  { id: "corina", name: "Corina McCoy", email: "corina@acme.com", role: "owner" },
  { id: "ada", name: "Ada Lovelace", email: "ada@acme.com", role: "admin" },
  { id: "grace", name: "Grace Hopper", email: "grace@acme.com", role: "member" },
  { id: "inv-1", email: "alan@acme.com", role: "member", pending: true },
];
export function MemberListDemo({ p }: { p: Props }) {
  const [members, setMembers] = useState(demoMembers);
  const visible = bool(p.pending) ? members : members.filter((m) => !m.pending);
  return (
    <div style={{ width: "100%", maxWidth: 640 }}>
      <MemberList
        members={visible}
        roles={demoRoles}
        currentUserId="corina"
        teamName="Acme Inc."
        onInvite={bool(p.invite) ? (emails, role) => { setMembers((m) => [...m, ...emails.map((email) => ({ id: `inv-${email}`, email, role, pending: true }))]); toast({ title: `Invited ${emails.length} ${emails.length === 1 ? "person" : "people"}` }); } : undefined}
        onRoleChange={bool(p.editable) ? (id, role) => setMembers((m) => m.map((x) => (x.id === id ? { ...x, role } : x))) : undefined}
        onRemove={bool(p.editable) ? (id) => setMembers((m) => m.filter((x) => x.id !== id)) : undefined}
        onResend={(id) => toast({ title: `Invite resent to ${members.find((m) => m.id === id)?.email}` })}
        onRevoke={(id) => setMembers((m) => m.filter((x) => x.id !== id))}
      />
    </div>
  );
}

export function InspectorDemo({ p }: { p: Props }) {
  const mixed = bool(p.mixed);
  const [frame, setFrame] = useState({ x: 120, y: 48, w: 320, h: 200, r: 0, radius: 8 });
  const [opacity, setOpacity] = useState(100);
  const setN = (k: keyof typeof frame) => (v: number | null) => v !== null && setFrame((f) => ({ ...f, [k]: v }));
  return (
    <Inspector aria-label="Properties" className="inspector-demo">
      <InspectorSection title={mixed ? "3 layers" : "Frame"} actions={<Button size="sm" variant="ghost" icon="more" aria-label="Frame options" />}>
        <InspectorRow label="Position">
          <NumberInput size="xs" hideStepper leading="X" value={frame.x} onValueChange={setN("x")} mixed={mixed} />
          <NumberInput size="xs" hideStepper leading="Y" value={frame.y} onValueChange={setN("y")} />
        </InspectorRow>
        <InspectorRow label="Size">
          <NumberInput size="xs" hideStepper leading="W" value={frame.w} onValueChange={setN("w")} min={0} mixed={mixed} />
          <NumberInput size="xs" hideStepper leading="H" value={frame.h} onValueChange={setN("h")} min={0} />
        </InspectorRow>
        <InspectorRow label="Rotation">
          <NumberInput size="xs" hideStepper icon="rotateCw" aria-label="Rotation" value={frame.r} onValueChange={setN("r")} unit="°" min={-360} max={360} />
          <NumberInput size="xs" hideStepper icon="squareRoundCorner" aria-label="Corner radius" value={frame.radius} onValueChange={setN("radius")} min={0} />
        </InspectorRow>
        <InspectorRow label="Align">
          <Segmented size="xs" block aria-label="Align" defaultValue="left" items={[{ value: "left", icon: "alignLeft", title: "Left" }, { value: "center", icon: "alignCenter", title: "Center" }, { value: "right", icon: "alignRight", title: "Right" }]} />
        </InspectorRow>
      </InspectorSection>
      <InspectorSection title="Layer">
        <InspectorRow label="Blend">
          <Select size="xs" placeholder={mixed ? "Mixed" : undefined} defaultValue={mixed ? "" : "normal"} options={["normal", "multiply", "screen", "overlay"].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))} />
        </InspectorRow>
        <InspectorRow label="Opacity">
          <NumberInput size="xs" hideStepper icon="blend" aria-label="Opacity" value={opacity} onValueChange={(v) => v !== null && setOpacity(v)} min={0} max={100} unit="%" />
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
          <ColorPicker size="xs" defaultValue={{ h: 226, s: 100, l: 59, a: 100 }} />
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
        <ToggleButton size="sm" variant="ghost" icon="panelLeft" aria-label="Sidebar" pressed={!sidebar} onPressedChange={(on) => setSidebar(!on)} />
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

/* ---- SaaS page components ---- */

const saasNav = (collapsible: boolean, rail = false) => (
  <SideNav
    key={rail ? "rail" : "full"}
    collapsible={collapsible}
    defaultCollapsed={rail}
    header={<Text size="title">Acme</Text>}
    footer={<Button variant="ghost" block leading={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</Button>}
  >
    <List>
      <ListItem icon="home" label="Overview" href="#overview" selected={!rail} />
      <ListItem icon="users" label="Customers" href="#customers" selected={rail} />
      <ListItem icon="chartPie" label="Reports" href="#reports" />
      <ListItem icon="settings" label="Settings" href="#settings" />
    </List>
  </SideNav>
);
export const saasStats = { revenue: [32, 34, 31, 38, 41, 40, 46, 48], churn: [4.1, 3.9, 4.2, 3.8, 3.6, 3.7, 3.4, 3.2] };

/* Contacts with a 3-segment relationship meter: 3 green strong, 2 blue medium, 1 yellow weak. */
const strength = { 3: { color: "success", label: "Strong" }, 2: { color: "primary", label: "Medium" }, 1: { color: "warning", label: "Weak" } } as const;
const contacts = [
  { section: "Customers", name: "Ada Lovelace", company: "Analytical Engines", level: 3 },
  { section: "Customers", name: "Grace Hopper", company: "Compiler Co.", level: 2 },
  { section: "Customers", name: "Alan Turing", company: "Bletchley Labs", level: 1 },
  { section: "Leads", name: "Katherine Johnson", company: "Orbit Analytics", level: 2 },
  { section: "Leads", name: "Edsger Dijkstra", company: "Shortest Path Ltd", level: 1 },
] as const;

function ContactsPanes() {
  const [selected, setSelected] = useState<string>(contacts[0].name);
  const c = contacts.find((x) => x.name === selected)!;
  const meter = (level: 1 | 2 | 3) => <Progress segments={3} size="sm" value={level} max={3} color={strength[level].color} label={`Relationship: ${strength[level].label}`} />;
  return (
    <Panes>
      <Pane id="contacts" label="Contacts" defaultSize={42} min={180}>
        <List aria-label="Contacts">
          {["Customers", "Leads"].map((section) => (
            <ListSection key={section} title={section}>
              {contacts.filter((x) => x.section === section).map((x) => (
                <ListItem key={x.name} leading={<Avatar name={x.name} size="sm" />} label={x.name} description={x.company} trailing={meter(x.level)} selected={x.name === selected} onClick={() => setSelected(x.name)} />
              ))}
            </ListSection>
          ))}
        </List>
      </Pane>
      <Pane id="detail" label="Contact" min={160}>
        <div className="stack" style={{ padding: "var(--page-padding)" }}>
          <div className="row"><Avatar name={c.name} size="lg" /><TextPair size="title" title={c.name} description={c.company} /></div>
          <DataList items={[{ label: "Relationship", value: <span className="row"><span style={{ width: 64 }}>{meter(c.level)}</span><Text size="sm" tone="muted">{strength[c.level].label}</Text></span> }, { label: "List", value: c.section }, { label: "Owner", value: "Ada Lovelace" }]} />
        </div>
      </Pane>
    </Panes>
  );
}

export function AppShellDemo({ p }: { p: Props }) {
  const contactsView = p.content === "contacts";
  return (
    <div style={{ width: Number(p.width) || undefined, maxWidth: "100%", height: 460, resize: "horizontal", overflow: "hidden", border: "1px dashed var(--color-border-strong)" }} title="Drag the corner to resize">
      <AppShell
        landmarks={false}
        inset={bool(p.inset)}
        nav={bool(p.nav) ? saasNav(bool(p.collapsible), contactsView) : undefined}
        header={<><Input size="sm" icon="search" placeholder="Search" aria-label="Search" containerStyle={{ maxWidth: 240 }} /><span className="grow" /><Button size="sm" variant="ghost" icon="bell" aria-label="Notifications" /><Button size="sm" variant="fill" color="primary" icon="plus">New</Button></>}
      >
        {contactsView ? <ContactsPanes /> : <div className="stack">
          <TextPair size="title" titleAs="h1" title="Overview" description="How the workspace did this month." />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "var(--layout-gap)" }}>
            <StatTile label="Revenue" value="$48,200" delta={12.4} caption="vs. last month" trend={saasStats.revenue} />
            <StatTile label="Churn" value="3.2%" delta={-0.4} deltaSuffix=" pts" invert caption="vs. last month" trend={saasStats.churn} />
          </div>
        </div>}
      </AppShell>
    </div>
  );
}

const statuses: Option[] = [{ value: "open", label: "Open" }, { value: "progress", label: "In progress" }, { value: "review", label: "In review" }, { value: "done", label: "Done" }];
const priorities: Option[] = [{ value: "urgent", label: "Urgent" }, { value: "high", label: "High" }, { value: "low", label: "Low" }];
export const demoFilterFields: FilterField[] = [
  { key: "status", label: "Status", icon: "circleDashed", options: statuses },
  { key: "assignee", label: "Assignee", icon: "user", options: people },
  { key: "priority", label: "Priority", icon: "signal", options: priorities },
  {
    key: "due", label: "Due", icon: "calendar",
    summary: (v) => (v[0] ? `before ${new Date(`${v[0]}T00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : "any"),
    // Picking a day sets the filter and closes the popover. Values are YYYY-MM-DD strings.
    editor: (values, onChange, close) => (
      <Calendar
        autoFocus
        value={values[0] ? new Date(`${values[0]}T00:00`) : null}
        onChange={(d) => {
          onChange([`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`]);
          close();
        }}
      />
    ),
  },
];
export function FilterBarDemo({ p }: { p: Props }) {
  const [filters, setFilters] = useState<Filter[]>(bool(p.preset) ? [{ field: "status", values: ["open"] }, { field: "assignee", values: ["ada-lovelace"] }] : []);
  const [search, setSearch] = useState("");
  return (
    <div style={{ width: "100%" }}>
      <FilterBar
        fields={demoFilterFields}
        filters={filters}
        onChange={setFilters}
        search={p.search !== "none" ? search : undefined}
        onSearchChange={p.search !== "none" ? setSearch : undefined}
        searchPosition={p.search === "trailing" ? "trailing" : "leading"}
        searchPlaceholder="Search issues…"
        trailing={bool(p.trailing) ? <Dropdown size="sm" variant="ghost" icon="arrowDownUp" label="Sort"><ListItem label="Newest" selected /><ListItem label="Priority" /></Dropdown> : undefined}
      />
    </div>
  );
}

// Relative to today, so the Chat's date titles show Today, Yesterday and a weekday.
const daysAgo = (days: number, h: number, m: number) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(h, m, 0, 0);
  return d;
};
const chatStart: ChatMessage[] = [
  { id: "1", direction: "outgoing", name: "You", time: daysAgo(3, 8, 40), content: "Is a burr grinder worth it for pour-over?" },
  { id: "2", direction: "incoming", name: "Barista bot", time: daysAgo(3, 8, 41), content: "Yes. Even grounds extract evenly, which matters more than the kettle.", reactions: [{ emoji: "👍", count: 1, reacted: true, users: ["You"] }] },
  { id: "3", direction: "outgoing", name: "You", time: daysAgo(1, 9, 12), content: "Why does my pour-over taste sour?" },
  { id: "4", direction: "outgoing", name: "You", time: daysAgo(1, 9, 12), content: "Medium roast, 1:16 ratio." },
  { id: "5", direction: "incoming", name: "Barista bot", time: daysAgo(1, 9, 13), content: <>Sour usually means under-extraction <Cite title="Extraction basics" />. Try a finer grind first.</>, citations: [{ title: "Extraction basics", source: "baristahustle.com" }] },
  { id: "6", direction: "outgoing", name: "You", time: daysAgo(0, 8, 5), content: "Finer grind helped, still a little sharp. @Grace Hopper had the same.", mentions: ["@Grace Hopper"] },
  { id: "7", direction: "incoming", name: "Barista bot", time: daysAgo(0, 8, 6), content: <Markdown>{"Then brew a little **hotter**:\n\n1. Heat the water to `94 °C`\n2. Pour in *three* even stages\n3. Aim for about 3 minutes\n\nStill sharp? See the [brewing guide](https://example.com/brewing)."}</Markdown>, reactions: [{ emoji: "🙏", count: 1, reacted: true, users: ["You"] }] },
];

/** Toggles the current user ("You") on one emoji, as an app would before saving. */
export const toggleReaction = (list: ReactionData[] = [], emoji: string): ReactionData[] => {
  const r = list.find((x) => x.emoji === emoji);
  if (!r) return [...list, { emoji, count: 1, reacted: true, users: ["You"] }];
  const next = r.reacted
    ? { ...r, reacted: false, count: r.count - 1, users: r.users?.filter((u) => u !== "You") }
    : { ...r, reacted: true, count: r.count + 1, users: [...(r.users ?? []), "You"] };
  return list.map((x) => (x === r ? next : x)).filter((x) => x.count > 0);
};
export const demoReactions: ReactionData[] = [
  { emoji: "👍", count: 3, reacted: true, users: ["You", "Grace Hopper", "Alan Turing"] },
  { emoji: "🎉", count: 2, users: ["Grace Hopper", "Katherine Johnson"] },
  { emoji: "👀", count: 1, users: ["Margaret Hamilton"] },
];
/** Holds reactions in state for stateless docs previews. */
export function WithReactions({ children }: { children: (reactions: ReactionData[], onReact: (emoji: string) => void) => ReactNode }) {
  const [reactions, setReactions] = useState(demoReactions);
  return children(reactions, (emoji) => setReactions((all) => toggleReaction(all, emoji)));
}

/** Chat with state, so sending and inline edits stick. */
export function ChatDemo({ p }: { p: Props }) {
  const [messages, setMessages] = useState(chatStart);
  const shown = messages.map((m) => ({ ...m, avatar: <Avatar size="sm" name={String(m.name)} /> }));
  return (
    <Chat
      messages={shown}
      groupMessages={bool(p.groupMessages)}
      hideAvatars={!bool(p.avatars)}
      hideNames={!bool(p.names)}
      hideTime={!bool(p.time)}
      hideActions={!bool(p.actions)}
      hideReactions={!bool(p.reactions)}
      dateTitles={bool(p.dateTitles)}
      onReact={(m, emoji) => setMessages((all) => all.map((x) => (x.id === m.id ? { ...x, reactions: toggleReaction(x.reactions, emoji) } : x)))}
      onFeedback={(m, value) => setMessages((all) => all.map((x) => (x.id === m.id ? { ...x, feedback: value } : x)))}
      namePosition={p.namePosition === "bottom" ? "bottom" : undefined}
      typing={bool(p.typing)}
      maxHeight={320}
      mentions={[mentionPeople, { trigger: "/", items: commands.filter((c) => c.value !== "clear") }]}
      onEdit={(m, text) => setMessages((all) => all.map((x) => (x.id === m.id ? { ...x, content: text } : x)))}
      onSend={bool(p.composer) ? (text, _files, mentions) => text && setMessages((all) => [...all, { id: String(all.length + 1), direction: "outgoing", name: "You", time: new Date(), content: text, mentions }]) : undefined}
    />
  );
}

/** InfiniteScroll with a fake API: 15 messages a page, 60 in all, 600ms per page. */
export function InfiniteScrollDemo({ p }: { p: Props }) {
  const [items, setItems] = useState(() => Array.from({ length: 15 }, (_, i) => i));
  const total = 60;
  const loadMore = () => new Promise<void>((done) => setTimeout(() => { setItems((all) => [...all, ...Array.from({ length: 15 }, (_, i) => all.length + i)].slice(0, total)); done(); }, 600));
  const senders = ["Grace Hopper", "Alan Turing", "Ada Lovelace", "Katherine Johnson"];
  return (
    <div style={{ height: 320, width: "100%", overflowY: "auto" }}>
      <InfiniteScroll hasMore={items.length < total} onLoadMore={loadMore} end={bool(p.end) ? "You're all caught up" : undefined}>
        <List>
          {items.map((i) => <ListItem key={i} leading={<Avatar size="sm" name={senders[i % 4]} />} label={senders[i % 4]} description={`Message ${i + 1} of ${total}`} />)}
        </List>
      </InfiniteScroll>
    </div>
  );
}

/* Charts: realistic sample data for the chart docs pages and tiles. */
export const chartRevenue = [
  { month: "Jan", starter: 12400, pro: 28600, enterprise: 41000 },
  { month: "Feb", starter: 13100, pro: 30200, enterprise: 41000 },
  { month: "Mar", starter: 14800, pro: 33900, enterprise: 46500 },
  { month: "Apr", starter: 14200, pro: 35100, enterprise: 46500 },
  { month: "May", starter: 15900, pro: 38400, enterprise: 52000 },
  { month: "Jun", starter: 17300, pro: 41800, enterprise: 58500 },
];
export const chartPlans = [{ key: "starter", label: "Starter" }, { key: "pro", label: "Pro" }, { key: "enterprise", label: "Enterprise" }];
/* Sales by product, with names too long for a chart's side. */
export const chartProducts = [
  { product: "Slow-roasted chicken bowl with lemon and herbs", sales: 9480 },
  { product: "Grilled salmon, sweet potato and green beans", sales: 7260 },
  { product: "Lentil soup", sales: 5130 },
  { product: "Oven-baked vegetable lasagne for two people", sales: 4390 },
  { product: "Fruit salad", sales: 2210 },
];
export const chartProductSeries = [{ key: "sales", label: "Sales" }];
export const chartUsers = [
  { week: "W1", web: 3120, ios: 1840, android: 1210 },
  { week: "W2", web: 3260, ios: 1910, android: 1290 },
  { week: "W3", web: 3180, ios: 2050, android: 1380 },
  { week: "W4", web: 3410, ios: 2120, android: 1350 },
  { week: "W5", web: 3590, ios: 2240, android: 1470 },
  { week: "W6", web: 3520, ios: 2390, android: 1560 },
  { week: "W7", web: 3780, ios: 2460, android: 1610 },
  { week: "W8", web: 3940, ios: 2610, android: 1720 },
];
export const chartPlatforms = [{ key: "web", label: "Web" }, { key: "ios", label: "iOS" }, { key: "android", label: "Android" }];
export const chartTraffic = [
  { day: "Mon", organic: 4200, direct: 2100, referral: 980 },
  { day: "Tue", organic: 4650, direct: 2380, referral: 1120 },
  { day: "Wed", organic: 4910, direct: 2290, referral: 1340 },
  { day: "Thu", organic: 4780, direct: 2510, referral: 1280 },
  { day: "Fri", organic: 4320, direct: 2200, referral: 1060 },
  { day: "Sat", organic: 3010, direct: 1540, referral: 720 },
  { day: "Sun", organic: 2840, direct: 1420, referral: 690 },
];
export const chartSources = [{ key: "organic", label: "Organic search" }, { key: "direct", label: "Direct" }, { key: "referral", label: "Referral" }];
/* Hourly requests for one day: 20,501 in all, an average of 854 an hour. */
export const chartRequests = [200, 160, 140, 130, 150, 230, 370, 630, 920, 1160, 1260, 1200, 1340, 1480, 1420, 1340, 1240, 1410, 1630, 1310, 980, 780, 610, 411].map((requests, h) => ({ hour: `${String(h).padStart(2, "0")}:00`, requests }));
export const chartRequestSeries = [{ key: "requests", label: "Requests" }];
/* People on a team each month, March 2022 to October 2026. */
const teamSizes = [...Array(8).fill(1), 2, 2, 2, ...Array(12).fill(3), ...Array(10).fill(2), 3, 4, ...Array(12).fill(3), ...Array(9).fill(2)] as number[];
export const chartTeam = teamSizes.map((people, i) => ({ month: `${new Date(2022, 2 + i, 1).toLocaleString("en-US", { month: "short" })} '${22 + Math.floor((2 + i) / 12)}`, people }));
export const chartTeamSeries = [{ key: "people", label: "People" }];
export const chartDevices = [{ desktop: 5840, mobile: 4120, tablet: 960 }];
export const chartDeviceSeries = [{ key: "desktop", label: "Desktop" }, { key: "mobile", label: "Mobile" }, { key: "tablet", label: "Tablet" }];
export const funnelSignup = [
  { label: "Visited site", value: 18400 },
  { label: "Viewed pricing", value: 11400 },
  { label: "Started signup", value: 6900 },
  { label: "Verified email", value: 5300 },
  { label: "Activated", value: 3100 },
];
/* Accounts: seats, support tickets a month and open projects. */
const account = ([label, x, y, size]: [string, number, number, number]) => ({ label, x, y, size });
export const scatterAccounts = [
  { name: "Self-serve", points: ([["Fern & Co", 8, 6, 3], ["Lumen", 14, 9, 5], ["Paperboat", 19, 17, 4], ["Northside", 26, 15, 9], ["Kite Labs", 33, 26, 12], ["Marlow", 41, 24, 8], ["Tidepool", 48, 37, 15], ["Ostrich", 57, 34, 11], ["Bright Oak", 66, 48, 19], ["Halfmoon", 78, 45, 16]] as [string, number, number, number][]).map(account) },
  { name: "Sales-led", points: ([["Arbor", 38, 9, 14], ["Quarry", 52, 14, 22], ["Vela", 64, 12, 18], ["Summit", 75, 21, 35], ["Harbor", 88, 19, 28], ["Meridian", 97, 28, 46], ["Atlas", 109, 25, 39], ["Cobalt", 118, 34, 58], ["Juniper", 131, 31, 51], ["Everline", 142, 41, 74]] as [string, number, number, number][]).map(account) },
];
export const usdFull = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
export const usdCompact = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(n);
export const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
// Monthly sales by region, in thousands of dollars.
export const regionSales = ([
  ["North America", [412, 398, 441, 467, 480, 512, 498, 476, 531, 562, 648, 703]],
  ["Europe", [338, 321, 356, 349, 372, 381, 326, 294, 388, 415, 472, 518]],
  ["Asia Pacific", [186, 142, 204, 221, 238, 247, 262, 271, 285, 304, 341, 329]],
  ["Latin America", [94, 118, 102, 109, 121, 116, 128, 133, 141, 152, 187, 214]],
  ["Middle East", [71, 76, 58, 63, 84, 88, 79, 82, 97, 104, 126, 119]],
  ["Africa", [38, 41, 45, 43, 52, 56, 61, 58, 66, 72, 85, 91]],
] as [string, number[]][]).map(([label, values]) => ({ label, values: values.map((v) => v * 1000) }));
// Of the people who joined each month, how many were active each month after; each later row has one month less.
export const retention = [
  { label: "Jan", size: 1240, values: [54, 45, 38, 34, 31, 29, 27, 26, 25, 24, 23, 23] },
  { label: "Feb", size: 1310, values: [52, 43, 37, 32, 30, 27, 26, 24, 23, 22, 22] },
  { label: "Mar", size: 1455, values: [55, 46, 40, 35, 32, 30, 28, 27, 26, 25] },
  { label: "Apr", size: 1390, values: [51, 42, 36, 32, 29, 27, 25, 24, 23] },
  { label: "May", size: 1602, values: [57, 48, 42, 37, 34, 32, 30, 29] },
  { label: "Jun", size: 1718, values: [66, 58, 51, 47, 44, 42, 40] },
  { label: "Jul", size: 1684, values: [61, 52, 46, 41, 38, 36] },
  { label: "Aug", size: 1530, values: [59, 50, 43, 39, 36] },
  { label: "Sep", size: 1795, values: [62, 53, 47, 42] },
  { label: "Oct", size: 1876, values: [64, 55, 49] },
  { label: "Nov", size: 1940, values: [63, 56] },
  { label: "Dec", size: 2015, values: [67] },
].map((row) => ({ ...row, values: row.values.map((percent) => Math.round((percent / 100) * row.size)) }));
// 17 weeks of daily commits, Sunday Aug 30 to Saturday Dec 26 2026: 489 in all, quieter on weekends.
export const heatmapCommits = [0,9,5,0,7,6,0,6,8,6,8,7,9,0,0,9,8,0,9,5,6,7,0,7,13,9,9,4,7,14,5,5,11,4,0,0,5,5,12,7,9,6,0,4,6,5,5,0,6,0,5,4,7,8,5,0,0,0,5,4,0,4,4,0,5,0,6,4,5,0,0,5,4,0,5,0,0,0,0,0,4,4,0,0,0,0,0,0,6,0,0,0,5,5,0,8,7,5,5,9,8,4,0,0,0,0,7,4,9,5,7,0,6,5,5,12,0,6,0]
  .map((value, i) => ({ date: new Date(2026, 7, 30 + i), value }));
export const commits = (n: number) => `${n} commit${n === 1 ? "" : "s"}`;

/** Picked or dropped files as Attachments, with a preview for images. */
export const toAttachments = (files: File[]): AttachmentData[] =>
  files.map((f) => ({
    id: `${f.name}-${f.lastModified}-${Math.random()}`,
    type: f.type.startsWith("image/") ? "image" : "file",
    name: f.name,
    url: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined,
    size: f.size > 1024 * 1024 ? `${(f.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`,
  }));

const mailDrafts = [
  { key: "A", label: "Gentle ask", body: "Hi Sam,\n\nI'm making good progress on the report, but a couple of the regional numbers didn't line up, and I'd like to get the analysis right. Would it be possible to push the deadline to Tuesday?\n\nIf Friday really matters, just say so and I'll make it work. Either way, I'll send what I have on Friday.\n\nThanks so much,\nAlex" },
  { key: "B", label: "Offer a trade-off", body: "Hi Sam,\n\nI can deliver the report on Friday without the regional breakdown, or the full version on Tuesday. Which works better for you?\n\nThanks,\nAlex" },
  { key: "C", label: "Be direct", body: "Hi Sam,\n\nThe report needs until Tuesday to be accurate. I'll send a draft on Friday.\n\nAlex" },
];

export const mailVariables: Option[] = [
  { value: "first_name", label: "First name", icon: "user" },
  { value: "company", label: "Company", icon: "building2" },
  { value: "renewal_date", label: "Renewal date", icon: "calendar" },
  { value: "seats", label: "Seats", icon: "users" },
  { value: "sender", label: "Your name", icon: "penLine" },
];
export const mailTemplate = "Hello {{first_name}},\n\nYour plan for {{company}} renews on {{renewal_date}} with {{seats}} seats. The new price list and a summary of this year are attached.\n\nWant to change anything before then? Just reply to this email.\n\nBest,\n{{sender}}";
const longMail = `Hi Sam,\n\nHere is where the report stands, region by region.\n\n${["North", "South", "East", "West", "Central", "Coastal", "Mountain", "Lakes", "Islands", "Metro"].map((r, i) => `${r}: the numbers for this quarter are in and checked against last year. ${i % 2 ? "Two stores reported late, so their totals are estimates until Tuesday." : "Nothing looks out of place, and the summary is ready to read."}`).join("\n\n")}\n\nThanks,\nAlex`;
const mailFiles: AttachmentData[] = [
  { id: "prices", type: "file", name: "price-list.pdf", size: "240 KB" },
  { id: "summary", type: "image", name: "year-summary.jpg", url: "https://picsum.photos/seed/summary/160", size: "1.2 MB" },
];

export function MailComposeDemo({ p }: { p: Record<string, unknown> }) {
  const [draft, setDraft] = useState(0);
  const [body, setBody] = useState(p.variables ? mailTemplate : p.longBody ? longMail : mailDrafts[0].body);
  const [files, setFiles] = useState(p.attachments ? mailFiles : []);
  const input = useRef<HTMLInputElement>(null);
  const addFiles = (added: File[]) => setFiles((f) => [...f, ...toAttachments(added)]);
  const pick = (i: number) => { setDraft(i); setBody(mailDrafts[i].body); };
  return (
    <>
      {bool(p.attachments) && <input ref={input} type="file" multiple hidden aria-label="Files to attach" onChange={(e) => { addFiles([...e.target.files ?? []]); e.target.value = ""; }} />}
      <MailCompose
        from={p.from === "select" ? <Select size="sm" look="button" aria-label="From" options={[{ value: "alex@work.com", label: "Alex Kim <alex@work.com>" }, { value: "alex@home.com", label: "Alex Kim <alex@home.com>" }]} />
          : p.from === "fixed" ? "Alex Kim <alex@work.com>" : undefined}
        defaultTo={[{ value: "sam@example.com", label: "Sam Carter", icon: <Avatar name="Sam Carter" size="xs" /> }]}
        recipients={[{ value: "jordan@example.com", label: "Jordan Lee" }, { value: "riley@example.com", label: "Riley Park" }]}
        hideCcBcc={p.ccBcc === false}
        defaultSubject={p.variables ? "Your plan renews soon" : "Quick question on Friday's deadline"}
        body={body}
        onBodyChange={setBody}
        variables={p.variables ? mailVariables : undefined}
        attachments={files}
        onRemoveAttachment={(id) => setFiles((f) => f.filter((x) => x.id !== id))}
        onReorderAttachments={(ids) => setFiles((f) => ids.map((id) => f.find((x) => x.id === id)!))}
        onAttach={p.attachments ? () => input.current?.click() : undefined}
        onFiles={p.attachments ? addFiles : undefined}
        readOnly={p.readOnly === true}
        prepend={p.drafts === false ? undefined : mailDrafts.map((d, i) => (
          <ToggleButton key={d.key} variant="ghost" pressed={draft === i} onPressedChange={() => pick(i)} leading={<Kbd>{d.key}</Kbd>}>{d.label}</ToggleButton>
        ))}
        actions={p.actions === false ? undefined : <>
          <Button variant="fill" color="primary" icon="send" onClick={() => toast("Sent")}>Send now</Button>
          <Button icon="clock">Schedule</Button>
          <CopyButton variant="ghost" value={body} aria-label="Copy text" />
        </>}
      />
    </>
  );
}

/** Events around today: day offset, start and end hour (null for all day). */
const calendarEvents = (): CalendarEvent[] => {
  const now = new Date();
  const at = (day: number, hour = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, 0, hour * 60);
  const rows: [string, number, number | null, number, CalendarEvent["color"]?][] = [
    ["Standup", 0, 9, 9.5, "primary"], ["Design review", 0, 10, 11.5, "success"], ["Interview: Ada", 0, 10.5, 12, "warning"], ["Lunch with Grace", 0, 12.5, 13.5], ["Ship 0.11", 0, 15, 16, "danger"],
    ["Standup", 1, 9, 9.5, "primary"], ["Roadmap", 1, 13, 14.5, "success"], ["Standup", -1, 9, 9.5, "primary"], ["1:1 with Alan", -1, 14, 14.5], ["Offsite", 2, null, 4, "success"],
    ["Budget", -3, 11, 12, "warning"], ["Flight to Lisbon", 5, 6, 9, "danger"], ["Dentist", 8, 16, 17], ["Sprint planning", 7, 10, 11, "primary"], ["Sprint planning", -7, 10, 11, "primary"],
    ["Company holiday", -9, null, -8, "warning"], ["Retro", -10, 15, 16, "success"], ["Onboarding", 12, 9, 12, "primary"], ["Board meeting", 15, 13, 15, "danger"], ["Team dinner", -14, 19, 21],
  ];
  return rows.map(([title, day, start, end, color], i) => ({ id: String(i), title, color, allDay: start === null, start: at(day, start ?? 0), end: start === null ? at(end) : at(day, end) }));
};

type Meeting = { icon: IconName; tone: string; location: string; attendees: string[]; join?: { label: string; color: "primary" | "warning" } };

/** This week's meetings, for the custom cards. */
const meetings = (locale: string, weekStartsOn?: 0 | 1): CalendarEvent<Meeting>[] => {
  const week = weekDays(new Date(), weekStartsOn ?? localeWeekStart(locale));
  const at = (day: number, hour: number) => new Date(week[day].getFullYear(), week[day].getMonth(), week[day].getDate(), 0, hour * 60);
  const team = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Margaret Hamilton", "Edsger Dijkstra"];
  const work = { icon: "briefcaseBusiness", tone: "warning" } as const;
  const data = { icon: "chartLine", tone: "danger" } as const;
  const rows: [string, number, number, number, Meeting][] = [
    ["Webinar: Growing with client feedback, pilot group A", 0, 9, 12.5, { ...work, location: "Zoom", attendees: team, join: { label: "Join on Zoom", color: "primary" } }],
    ["API strategy workshop", 1, 8.5, 9, { ...work, location: "Room 2", attendees: team.slice(0, 3) }],
    ["Client feedback call, pilot group A", 1, 11, 12.5, { ...work, location: "Phone", attendees: team.slice(1, 5) }],
    ["Analytics deep dive: task completion trends", 2, 9, 12.5, { ...data, location: "Google Meet", attendees: team.slice(2, 4), join: { label: "Open Meet", color: "warning" } }],
    ["Shop review", 3, 11, 11.5, { ...work, location: "Room 1", attendees: team.slice(0, 2) }],
    ["Quarterly planning", 4, 9.5, 12, { ...data, location: "Zoom", attendees: team.slice(1), join: { label: "Join on Zoom", color: "primary" } }],
  ];
  return [
    { id: "freeze", title: "Dashboard: release freeze", start: at(2, 0), end: at(3, 0), allDay: true, color: "warning" },
    ...rows.map(([title, day, start, end, meeting], i) => ({ id: `meeting-${i}`, title, start: at(day, start), end: at(day, end), data: meeting })),
  ];
};

const oneLine = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;

/** Title and time in little room; a longer meeting adds its icon, attendees and a button at the bottom. */
function MeetingCard({ event, info, locale }: { event: CalendarEvent<Meeting>; info: CalendarEventInfo; locale: string }) {
  const { title, start, end, data } = event;
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).formatRange(start, end);
  const hours = (end.getTime() - start.getTime()) / 36e5;
  if (info.allDay || info.view === "month" || !data) return <Text as="span" size="sm" weight="medium" style={oneLine}>{title}</Text>;
  if (info.compact) {
    return (
      <>
        <Text as="span" size="sm" weight="medium" style={{ ...oneLine, lineHeight: 1.3 }}>{title}</Text>
        <Text as="span" size="xs" tone="muted" style={{ ...oneLine, lineHeight: 1.3 }}>{time}</Text>
      </>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)", height: "100%", padding: "var(--space-1)" }}>
      <span style={{ color: `var(--color-${data.tone})`, lineHeight: 0 }}><Icon name={data.icon} /></span>
      <Text as="span" size="sm" weight="medium">{title}</Text>
      <Text as="span" size="xs" tone="muted">{time}</Text>
      {hours >= 2 && <Text as="span" size="xs" tone="muted">{data.location}</Text>}
      <AvatarGroup size="sm" max={4}>{data.attendees.map((name) => <Avatar key={name} name={name} size="sm" />)}</AvatarGroup>
      {data.join && <Button size="xs" variant="fill" color={data.join.color} style={{ marginTop: "auto" }} onClick={() => toast(`${data.join?.label}: ${title}`)}>{data.join.label}</Button>}
    </div>
  );
}

const eventColors = (["primary", "success", "warning", "danger", "default"] as const).map((c) => ({
  value: c,
  title: c === "default" ? "Gray" : c[0].toUpperCase() + c.slice(1),
  label: <span style={{ width: 12, height: 12, borderRadius: "50%", background: c === "default" ? "var(--color-text-muted)" : `var(--color-${c})` }} />,
}));

/** The form in the event's popover. The end of an all-day event is shown as its last day. */
export function EventForm<T>({ draft, onChange, onSave, onDelete, locale }: { draft: CalendarEvent<T>; onChange: (draft: CalendarEvent<T>) => void; onSave: () => void; onDelete: () => void; locale?: string }) {
  const { start, end, allDay } = draft;
  const lastDay = addDays(end, -1);
  const setAllDay = (on: boolean) => {
    const nine = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 9);
    onChange({ ...draft, allDay: on, start: on ? startOfDay(start) : nine, end: on ? addDays(new Date(end.getTime() - 1), 1) : new Date(nine.getTime() + 36e5) });
  };
  // Moving the start keeps the length; an end before the start is moved after it.
  const setStart = (d: Date) => onChange({ ...draft, start: d, end: allDay ? addDays(d, Math.round((end.getTime() - start.getTime()) / 864e5)) : new Date(d.getTime() + end.getTime() - start.getTime()) });
  const setEnd = (d: Date) => onChange({ ...draft, end: allDay ? addDays(d, 1) : d > start ? d : new Date(start.getTime() + 18e5) });
  return (
    <form
      style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <Field label="Title"><Input required placeholder="Event title" value={draft.title} onChange={(e) => onChange({ ...draft, title: e.target.value })} /></Field>
      <Switch label="All day" checked={!!allDay} onChange={(e) => setAllDay(e.target.checked)} />
      <Field label="Start"><DatePicker block time={!allDay} locale={locale} value={start} onChange={setStart} /></Field>
      <Field label="End"><DatePicker block time={!allDay} locale={locale} min={startOfDay(start)} value={allDay ? lastDay : end} onChange={setEnd} /></Field>
      <Field label="Color"><Segmented block items={eventColors} value={draft.color ?? "default"} onChange={(c) => onChange({ ...draft, color: c as CalendarEvent["color"] })} /></Field>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <Button variant="ghost" color="danger" onClick={onDelete}>Delete</Button>
        <Button type="submit" variant="fill" color="primary">Save</Button>
      </div>
    </form>
  );
}

export function EventCalendarDemo({ p }: { p: Props }) {
  const locale = str(p.locale) || undefined;
  const weekStartsOn = p.weekStartsOn === "0" ? 0 : p.weekStartsOn === "1" ? 1 : undefined;
  const cards = bool(p.customCards);
  const editable = bool(p.addOnClick);
  const cardLocale = locale ?? globalThis.navigator?.language ?? "en";
  const [events, setEvents] = useState<CalendarEvent<Meeting>[]>(() => (cards ? meetings(cardLocale, weekStartsOn) : (calendarEvents() as CalendarEvent<Meeting>[])));
  const [view, setView] = useState(opt<CalendarView>(p.view, "month"));
  // The event in the popover, as edited so far, and whether it was just created.
  const [draft, setDraft] = useState<CalendarEvent<Meeting> | null>(null);
  const [isNew, setIsNew] = useState(false);

  const create = (range: CalendarRange) => {
    const event: CalendarEvent<Meeting> = { id: crypto.randomUUID(), title: "", color: "primary", ...range };
    setEvents((list) => [...list, event]);
    setDraft(event);
    setIsNew(true);
  };
  const save = () => draft && setEvents((list) => list.map((e) => (e.id === draft.id ? { ...draft, title: draft.title.trim() } : e)));
  const remove = () => draft && setEvents((list) => list.filter((e) => e.id !== draft.id));
  const onOpenEventChange = (id: string | null) => {
    // Closing keeps a new event once it has a title, and drops unsaved changes to an existing one.
    if (isNew && draft?.title.trim()) save();
    else if (isNew) remove();
    setIsNew(false);
    setDraft((id && events.find((e) => e.id === id)) || null);
  };

  return (
    // Taller hours and wider days for the cards: half an hour has room for two lines, and the week scrolls sideways.
    <div style={cards ? ({ width: "100%",  "--event-calendar-hour-height": "calc(var(--space-unit) * 22)", "--event-calendar-day-min-width": "calc(var(--space-unit) * 42)" } as CSSProperties) : { display: "contents" }}>
      <EventCalendar
        events={events}
        view={view}
        onViewChange={setView}
        onEventClick={editable ? undefined : (e) => toast(e.title)}
        onRangeSelect={editable ? create : undefined}
        openEventId={draft?.id ?? null}
        onOpenEventChange={onOpenEventChange}
        renderEventPopover={
          editable
            ? (_, close) =>
                draft && (
                  <EventForm
                    draft={draft}
                    onChange={setDraft}
                    locale={locale}
                    onSave={() => {
                      save();
                      close();
                    }}
                    onDelete={() => {
                      remove();
                      close();
                    }}
                  />
                )
            : undefined
        }
        renderEvent={cards ? (event, info) => <MeetingCard event={event} info={info} locale={cardLocale} /> : undefined}
        weekStartsOn={weekStartsOn}
        locale={locale}
        hours={{ start: num(p.start, 7), end: num(p.end, 20) }}
        weekends={opt(p.weekends, "show")}
      />
      {!editable && <Toaster />}
    </div>
  );
}

const cropPresets = [{ value: "16:9", label: "16:9" }, { value: "4:3", label: "4:3" }, { value: "1:1", label: "1:1" }, { value: "free", label: "Free" }];
/** "3:2", "1.91:1", "16/9", "1.5" or "free"; null when it is none of those. */
export function parseAspect(text: string): number | "free" | null {
  if (text.trim().toLowerCase() === "free") return "free";
  const m = text.trim().match(/^(\d*\.?\d+)(?:\s*[:/x×]\s*(\d*\.?\d+))?$/i);
  const ratio = m ? Number(m[1]) / Number(m[2] ?? 1) : NaN;
  return ratio >= 0.05 && ratio <= 20 ? ratio : null;
}
const fileSize = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

/** An object URL for the current crop, redrawn once the cropper has been still for a moment. */
function useCropPreview(src: string, area: CropArea | null) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!area) return;
    let stale = false;
    const timer = setTimeout(async () => {
      const blob = await cropImage(src, area, { type: "image/webp", size: 256 }).catch(() => null);
      if (blob && !stale) setUrl(URL.createObjectURL(blob));
    }, 80);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [src, area]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

type CropPhoto = { src: string; name: string; type: string };
type CropResult = { src: string; url: string; name: string; width: number; height: number; bytes: number };

/** Choose a photo, crop it to a preset or typed ratio, save it with cropImage and download it. In the page, or in a Modal. */
export function ImageCropperDemo({ p }: { p: Props }) {
  const round = p.shape === "round";
  const sample = round ? "pug" : "fjord";
  const [picked, setPicked] = useState<CropPhoto | null>(null);
  const photo = picked ?? { src: `/images/${sample}.jpg`, name: `${sample}.jpg`, type: "image/jpeg" };
  const [area, setArea] = useState<CropArea | null>(null);
  const [saved, setResult] = useState<CropResult | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  // Another example can show another sample.
  const result = saved?.src === photo.src ? saved : null;
  const preview = useCropPreview(photo.src, round ? area : null);

  // The sidebar's aspect and the one here edit the same thing; the last one typed wins.
  const given = str(p.aspect, "1:1");
  const [seen, setSeen] = useState(given);
  const [text, setText] = useState(given);
  const [lastAspect, setLastAspect] = useState<number | "free">(parseAspect(given) ?? 1);
  const type = (next: string) => {
    setText(next);
    const parsed = parseAspect(next);
    if (parsed) setLastAspect(parsed);
  };
  if (seen !== given) {
    setSeen(given);
    type(given);
  }
  const invalid = !parseAspect(text);

  const dropResult = () => {
    if (saved) URL.revokeObjectURL(saved.url);
    setResult(null);
    setError("");
  };
  const pick = (file?: File) => {
    if (!file) return;
    if (picked) URL.revokeObjectURL(picked.src);
    dropResult();
    setArea(null);
    setPicked({ src: URL.createObjectURL(file), name: file.name, type: file.type });
    if (p.modal) setOpen(true);
  };
  const save = async () => {
    if (!area) return;
    try {
      const blob = await cropImage(photo.src, area, { type: photo.type === "image/jpeg" ? "image/jpeg" : "image/png" });
      const turned = area.rotation % 180 !== 0;
      dropResult();
      setResult({ src: photo.src, url: URL.createObjectURL(blob), name: `${photo.name.replace(/\.[^.]+$/, "")}-cropped.${blob.type === "image/png" ? "png" : "jpg"}`, width: turned ? area.height : area.width, height: turned ? area.width : area.height, bytes: blob.size });
      setOpen(false);
    } catch {
      setError("This photo could not be cropped.");
    }
  };

  const cropper = (
    <DropZone accept="image/*" multiple={false} title="Drop to crop" onFiles={([file]) => pick(file)}>
      <ImageCropper src={photo.src} aspect={lastAspect} shape={round ? "round" : "rect"} maxZoom={num(p.maxZoom, 3)} rotatable={bool(p.rotatable)} hideZoom={bool(p.hideZoom)} onChange={setArea} />
    </DropZone>
  );
  // The home page tile: just the cropper and its live result.
  if (p.compact)
    return (
      <div className="stack" style={{ "--image-cropper-height": "280px" } as CSSProperties}>
        {cropper}
        <div className="row" style={{ justifyContent: "center" }}>
          {(["xl", "lg", "md"] as const).map((size) => <Avatar key={size} name="Pug" src={preview} size={size} />)}
        </div>
      </div>
    );

  const ratio = !round && (
    <Field label="Aspect ratio" error={invalid} hint={invalid ? "Type width:height, such as 3:2 or 1.91:1." : undefined}>
      <div className="row">
        <Segmented size="sm" aria-label="Aspect ratio presets" items={cropPresets} value={cropPresets.find((o) => parseAspect(o.value) === lastAspect)?.value ?? ""} onChange={type} />
        <Input size="sm" aria-label="Custom aspect ratio" value={text} onChange={(e) => type(e.target.value)} placeholder="3:2" containerStyle={{ width: 96 }} />
      </div>
    </Field>
  );
  const failure = error && <Text size="sm" role="alert">{error}</Text>;
  const choose = <Button icon="image" onClick={() => input.current?.click()}>Choose photo</Button>;
  const saveButton = <Button variant="fill" color="primary" disabled={!area} onClick={save}>Save</Button>;
  return (
    <div className="stack" dir={bool(p.rtl) ? "rtl" : undefined}>
      <input ref={input} type="file" accept="image/*" hidden aria-label="Photo to crop" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="row">
        {choose}
        {bool(p.modal) && <Button variant="ghost" icon="crop" onClick={() => setOpen(true)}>Crop this one</Button>}
        <Text as="span" size="sm" tone="muted" style={{ overflowWrap: "anywhere" }}>{photo.name}</Text>
      </div>
      {bool(p.modal) ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {!result && <img src={photo.src} alt="The photo to crop" style={{ alignSelf: "flex-start", maxHeight: 200, borderRadius: "var(--radius)" }} />}
          <Modal open={open} onClose={() => setOpen(false)} dismissible={false} title="Crop photo" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>{saveButton}</>}>
            {open && <div className="stack">{cropper}{ratio}{failure}</div>}
          </Modal>
        </>
      ) : (
        <>
          {cropper}
          {ratio}
          <div className="row">
            {round && <><Avatar name="Preview" src={preview} size="2xl" /><Avatar name="Preview" src={preview} size="xl" /><Avatar name="Preview" src={preview} size="md" /></>}
            {saveButton}
          </div>
          {failure}
        </>
      )}
      {result && (
        <div className="stack" role="status">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result.url} alt="The cropped photo" style={{ alignSelf: "flex-start", maxHeight: 240, borderRadius: round ? "50%" : "var(--radius)" }} />
          <div className="row">
            <Text as="span" size="sm" numeric>{result.width} × {result.height} px, {fileSize(result.bytes)}</Text>
            <a href={result.url} download={result.name} className="link">Download</a>
          </div>
        </div>
      )}
    </div>
  );
}

export const timelineGroups: TimelineGroup[] = [{ id: "design", label: "Design" }, { id: "backend", label: "Backend", color: "success" }, { id: "launch", label: "Launch", color: "warning" }];
/** A launch around today, as day offsets; the end is exclusive, and a milestone has none. */
export const timelineItems = (): TimelineItem[] => {
  const now = new Date();
  const at = (day: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + day);
  const rows: [string, string, string, string, number, number?, Partial<TimelineItem>?][] = [
    ["research", "Research synthesis", "design", "Jordan Diaz", -7, -2, { done: true }],
    ["onboarding", "Onboarding flows", "design", "Maya Singh", -3, 2, { progress: 55, dependsOn: ["research"] }],
    ["pricing", "New pricing table", "design", "Jordan Diaz", 2, 6, { progress: 20, dependsOn: ["onboarding"] }],
    ["webhooks", "Webhook retries", "backend", "Rui Nakamura", -6, 1, { progress: 70 }],
    ["limits", "Rate limits per key", "backend", "Rui Nakamura", 1, 6, { dependsOn: ["webhooks"] }],
    ["export", "Export over 10k rows", "backend", "Ada King", -5, -2, { progress: 80, overdue: true }],
    ["docs", "Docs & migration guide", "launch", "Ada King", 4, 9],
    ["beta", "Beta with 20 teams", "launch", "Maya Singh", 6, undefined, { dependsOn: ["pricing"] }],
    ["public", "Public launch", "launch", "Jordan Diaz", 10, undefined, { dependsOn: ["beta", "docs"] }],
  ];
  return rows.map(([id, label, group, person, start, end, rest]) => ({ id, label, group, start: at(start), end: end === undefined ? undefined : at(end), trailing: <Avatar name={person} size="xs" />, ...rest }));
};

export function TimelineDemo({ p }: { p: Props }) {
  const [items, setItems] = useState(() => (bool(p.compact) ? timelineItems().filter((i) => i.group !== "launch") : timelineItems()));
  const [view, setView] = useState(opt<TimelineView>(p.view, "3weeks"));
  const grouped = p.groups !== false;
  const launch = items.find((i) => i.id === "public");
  return (
    <>
      <Timeline
        title={str(p.title) || undefined}
        description={str(p.title) && launch ? `7 tasks · 2 milestones · ships ${launch.start.toLocaleDateString(str(p.locale) || undefined, { month: "short", day: "numeric" })}` : undefined}
        rowHeader="Task"
        items={items}
        groups={grouped ? timelineGroups.slice(0, bool(p.compact) ? 2 : 3) : undefined}
        view={view}
        onViewChange={setView}
        onChange={bool(p.readOnly) ? undefined : setItems}
        onItemClick={(item) => toast(item.label)}
        weekStartsOn={p.weekStartsOn === "0" ? 0 : p.weekStartsOn === "1" ? 1 : undefined}
        locale={str(p.locale) || undefined}
      />
      {/* The home page, which shows the compact version, already has one. */}
      {!bool(p.compact) && <Toaster />}
    </>
  );
}
