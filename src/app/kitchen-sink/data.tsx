"use client";

import { useMemo, useState } from "react";
import {
  ActivityFeed, Attachment, Avatar, AvatarGroup, Badge, Button, Card, DataList, DataListItem, DateAvatar, Dropdown, EmptyState, Icon, List, ListDivider,
  ListItem, RelativeTime, Segmented, Select, Table, Text, Timeline, Token, TokenInput, Toolbar, ToolbarGroup, toast, type Column, type Option, type TableSort,
} from "@/components";
import { timelineGroups, timelineItems } from "@/docs/demos";
import { Example, Grid, States, type Examples } from "./lib";

type Person = { id: string; name: string; email: string; roles: string[]; team: string; status: string; joined: string; commits: number };

const people: Person[] = [
  ["Ada Lovelace", "ada@example.com", "Engineer", "Platform", "Active", "2021-03-02", 812],
  ["Grace Hopper", "grace@example.com", "Engineer", "Compilers", "Active", "2019-11-14", 1204],
  ["Alan Turing", "alan@example.com", "Researcher", "Theory", "Away", "2020-06-23", 431],
  ["Katherine Johnson", "katherine@example.com", "Analyst", "Trajectory", "Active", "2018-01-09", 97],
  ["Margaret Hamilton", "margaret@example.com", "Lead", "Flight", "Active", "2017-08-30", 1530],
  ["Linus Torvalds", "linus@example.com", "Maintainer", "Kernel", "Busy", "2016-04-17", 9021],
  ["Barbara Liskov", "barbara@example.com", "Researcher", "Languages", "Offline", "2022-02-11", 265],
  ["Dennis Ritchie", "dennis@example.com", "Engineer", "Compilers", "Active", "2015-09-01", 2210],
  ["Radia Perlman", "radia@example.com", "Engineer", "Network", "Away", "2020-12-05", 388],
  ["Tim Berners-Lee", "tim@example.com", "Architect", "Web", "Active", "2019-05-21", 640],
].map(([name, email, role, team, status, joined, commits], i) => ({ id: `p${i}`, name, email, roles: i % 3 === 0 ? [role as string, "Reviewer"] : [role as string], team, status, joined, commits } as Person));

const roleOptions: Option[] = ["Engineer", "Researcher", "Analyst", "Lead", "Maintainer", "Architect", "Reviewer", "Admin"].map((r) => ({ value: r, label: r }));

const statusVariant: Record<string, "success" | "warning" | "danger" | "default"> = { Active: "success", Away: "warning", Busy: "danger", Offline: "default" };

const statuses = ["Active", "Away", "Busy", "Offline"];

/** Columns are built with the status setter in scope so the status cell can update the row. */
const makePersonColumns = (setStatus: (id: string, status: string) => void): Column<Person>[] => [
  { key: "name", header: "Name", width: 180, sticky: "left", editable: true },
  {
    key: "email",
    header: "Email",
    width: 220,
    editable: true,
    mono: true,
    contextMenu: (p, _i, { edit }) => (
      <>
        <ListItem icon="copy" label="Copy email" onClick={() => navigator.clipboard.writeText(p.email)} />
        <ListItem icon="arrowRight" label="Send email" onClick={() => window.open(`mailto:${p.email}`)} />
        <ListDivider />
        <ListItem icon="edit" label="Edit email" onClick={edit} />
      </>
    ),
  },
  {
    key: "roles",
    header: "Roles",
    width: 220,
    editable: true,
    sortValue: (p) => p.roles.join(", "),
    render: (p) => (
      <span className="table__cell-tokens">
        {p.roles.map((r) => (
          <Token key={r} size="sm" label={r} />
        ))}
      </span>
    ),
    editor: ({ value, setValue }) => (
      <TokenInput
        size="sm"
        autoFocus
        openOnFocus
        options={roleOptions}
        placeholder="Add role…"
        value={(value as string[]).map((r) => ({ value: r, label: r }))}
        onChange={(items) => setValue(items.map((i) => i.label))}
      />
    ),
  },
  { key: "team", header: "Team" },
  { key: "status", header: "Status", width: 130, render: (p) => <StatusCell person={p} onChange={(status) => setStatus(p.id, status)} /> },
  { key: "joined", header: "Joined", mono: true },
  { key: "commits", header: "Commits", width: 110, align: "end", mono: true },
  { key: "actions", header: "", width: 56, sticky: "right", align: "center", noMenu: true, render: () => <Button size="sm" variant="ghost" icon="settings" aria-label="Row actions" /> },
];

/** The badge is the dropdown trigger: a ghost button with no chevron. */
function StatusCell({ person, onChange }: { person: Person; onChange: (status: string) => void }) {
  return (
    <Dropdown size="sm" variant="ghost" hideChevron label={<Badge color={statusVariant[person.status]} dot>{person.status}</Badge>} className="table__cell-dropdown">
      {statuses.map((s) => (
        <ListItem key={s} label={s} selected={s === person.status} onClick={() => onChange(s)} />
      ))}
    </Dropdown>
  );
}

function TableExamples() {
  const [rows, setRows] = useState(people);
  const personColumns = useMemo(
    () => makePersonColumns((id, status) => setRows((r) => r.map((row) => (row.id === id ? { ...row, status } : row)))),
    [],
  );
  const [tableVariant, setTableVariant] = useState("default");
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);
  const bulkStatus = (status: string) => setRows((r) => r.map((row) => (selectedPeople.includes(row.id) ? { ...row, status } : row)));
  const bulkDelete = () => {
    setRows((r) => r.filter((row) => !selectedPeople.includes(row.id)));
    setSelectedPeople([]);
  };
  return (
    <div className="stack">
      <Text size="sm" tone="muted">Drag headers to reorder, drag a header edge to resize, click a Name, Email or Roles cell to edit, right-click an email, hover a header for its menu. Name and the actions stay put while scrolling.</Text>
      <Example scroll>
        <Segmented
          size="sm"
          value={tableVariant}
          onChange={setTableVariant}
          items={[{ value: "default", label: "Default" }, { value: "bordered", label: "Bordered" }, { value: "compact", label: "Compact" }, { value: "both", label: "Bordered + compact" }]}
        />
      </Example>
      {selectedPeople.length > 0 ? (
        <Toolbar aria-label="Bulk actions">
          <ToolbarGroup>
            <Text size="sm" tone="subtle" className="toolbar__text">{selectedPeople.length} selected</Text>
          </ToolbarGroup>
          <ToolbarGroup>
            <Dropdown size="sm" variant="ghost" label="Set status">
              {statuses.map((s) => (
                <ListItem key={s} label={s} onClick={() => bulkStatus(s)} />
              ))}
            </Dropdown>
            <Button size="sm" variant="ghost" color="danger" icon="trash" onClick={bulkDelete}>Delete</Button>
          </ToolbarGroup>
          <ToolbarGroup>
            <Button size="sm" variant="ghost" icon="x" onClick={() => setSelectedPeople([])}>Clear</Button>
          </ToolbarGroup>
        </Toolbar>
      ) : (
        <Text size="sm" tone="subtle">Select rows to see bulk actions. Shift-click selects a range.</Text>
      )}
      <Table
        columns={personColumns}
        rows={rows}
        rowKey={(p) => p.id}
        reorderable
        resizable
        columnMenu
        selectable
        selected={selectedPeople}
        onSelectionChange={setSelectedPeople}
        maxHeight={300}
        bordered={tableVariant === "bordered" || tableVariant === "both"}
        compact={tableVariant === "compact" || tableVariant === "both"}
        footer={{
          name: `${rows.length} people`,
          commits: rows.reduce((n, p) => n + p.commits, 0).toLocaleString(),
          status: `${rows.filter((p) => p.status === "Active").length} active`,
        }}
        onCellChange={(i, key, value) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value } : row)))}
      />
      <Example title="Plain and spacious, fills the width"><Invoices /></Example>
      <Example title="Browser-sized columns" note="read only, text wraps"><Beans /></Example>
      <Example title="Sorted by the app" note="click a header"><SortedBeans /></Example>
      <Example title="Stacked" note="cards, because the container is under 640px wide"><div style={{ maxWidth: 360 }}><StackedInvoices /></div></Example>
      <Example title="Empty"><Card size="sm"><EmptyState size="sm" icon="search" title="No people match “cobol”" description="Try another name or clear the filters." actions={<Button size="sm">Clear filters</Button>} /></Card></Example>
      <Example title="Row anchors" note="hover a name"><States slug="table" skip more={{ "Read only": { rowAnchors: true, editable: false, selectable: false, fill: true } }} min={2000} /></Example>
      <Example title="The same classes on a hand-written table">
        <table className="table">
          <thead>
            <tr>
              <th className="table__head-cell">Name</th>
              <th className="table__head-cell">Status</th>
              <th className="table__head-cell">ID</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Alpha", "success", "Active", "a1f9"],
              ["Beta", "warning", "Pending", "b7c2"],
              ["Gamma", "danger", "Failed", "c3e8"],
            ].map(([name, variant, status, id]) => (
              <tr key={id} className="table__row">
                <td className="table__cell">{name}</td>
                <td className="table__cell">
                  <Badge color={variant as "success" | "warning" | "danger"} dot>{status}</Badge>
                </td>
                <td className="table__cell table__cell--mono">{id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Example>
    </div>
  );
}

type Invoice = { id: string; customer: string; due: string; total: number; status: "Paid" | "Open" | "Overdue" };
const invoices: Invoice[] = [
  { id: "INV-1042", customer: "Analytical Engines", due: "Mar 30", total: 1280, status: "Open" },
  { id: "INV-1041", customer: "Compiler Co.", due: "Mar 12", total: 640, status: "Overdue" },
  { id: "INV-1040", customer: "Bletchley Labs", due: "Mar 2", total: 2150, status: "Paid" },
];
const invoiceColor = { Paid: "success", Open: "primary", Overdue: "danger" } as const;
function Invoices() {
  return (
    <Table plain spacious fill rows={invoices} rowKey={(r) => r.id} columns={[
      { key: "id", header: "Invoice", width: 110, mono: true },
      { key: "customer", header: "Customer", width: 200, flex: true },
      { key: "due", header: "Due", width: 90 },
      { key: "status", header: "Status", width: 110, render: (r) => <Badge variant="flat" color={invoiceColor[r.status]}>{r.status}</Badge> },
      { key: "total", header: "Total", width: 100, align: "end", render: (r) => <Text numeric>${r.total.toLocaleString("en-US")}</Text> },
    ]} />
  );
}

const beans = [
  { name: "Yirgacheffe Konga", notes: "Bergamot, apricot and black tea. Best as a pour-over, a little finer than usual.", origin: "Ethiopia", price: 18 },
  { name: "Huila Pink Bourbon", notes: "Red fruit and panela, with a long and very sweet finish.", origin: "Colombia", price: 21 },
  { name: "Cerrado Natural", notes: "Hazelnut and cocoa. The house espresso.", origin: "Brazil", price: 14 },
];
const beanColumns: Column<(typeof beans)[number]>[] = [
  { key: "name", header: "Coffee" },
  { key: "notes", header: "Tasting notes" },
  { key: "origin", header: "Origin" },
  { key: "price", header: "Price", align: "end", render: (b) => <Text numeric>${b.price}</Text> },
  { key: "actions", header: "", width: "auto", render: () => <Button size="sm">Order again</Button> },
];
function Beans() {
  return <Table layout="auto" columns={beanColumns} rows={beans} rowKey={(b) => b.name} />;
}

/** The app sorts, as a server would: the table only shows the order and reports clicks. */
function SortedBeans() {
  const [sort, setSort] = useState<TableSort | null>({ key: "price", dir: "desc" });
  const rows = sort ? beans.toSorted((a, b) => (sort.key === "price" ? a.price - b.price : a.name.localeCompare(b.name)) * (sort.dir === "asc" ? 1 : -1)) : beans;
  return <Table layout="auto" columns={beanColumns.map((c) => ({ ...c, sortable: c.key === "name" || c.key === "price" }))} rows={rows} rowKey={(b) => b.name} sort={sort} onSortChange={setSort} />;
}

function StackedInvoices() {
  return (
    <Table stack selectable columnMenu onSortChange={() => {}} rows={invoices} rowKey={(r) => r.id} footer={{ customer: "3 invoices", total: <Text numeric>$4,070</Text> }} columns={[
      { key: "customer", header: "Customer", width: 200 },
      { key: "status", header: "Status", width: 110, render: (r) => <Badge variant="flat" color={invoiceColor[r.status]}>{r.status}</Badge> },
      { key: "total", header: "Total", width: 100, align: "end", render: (r) => <Text numeric>${r.total.toLocaleString("en-US")}</Text> },
      { key: "due", header: "Due", width: 90, sortable: false, secondary: true },
      // Left out of the cards: it is on the invoice's own page.
      { key: "id", header: "Invoice", width: 110, mono: true, secondary: "hide" },
      { key: "actions", header: "", width: "auto", noMenu: true, render: () => <Button size="sm">Send reminder</Button> },
    ]} />
  );
}

function TimelineExample() {
  const [items, setItems] = useState(timelineItems);
  return <Timeline title="Launch v2.4" description="7 tasks, 2 milestones" rowHeader="Task" items={items} groups={timelineGroups} onChange={setItems} onItemClick={(i) => toast(i.label)} actions={<Button size="sm" icon="plus">Add task</Button>} />;
}

const team = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Margaret Hamilton"];
const minute = 60000;
const loadedAt = Date.now();

export const data: Examples = {
  avatar: () => (
    <Grid>
      <Example title="Sizes, shapes and a photo">
        <div className="row">
          <Avatar name="Ada Lovelace" size="xs" />
          <Avatar name="Ada Lovelace" size="sm" />
          <Avatar name="Grace Hopper" />
          <Avatar name="Alan Turing" size="lg" />
          <Avatar name="Katherine Johnson" shape="square" />
          <Avatar name="Linus Torvalds" src="https://i.pravatar.cc/80?img=12" />
        </div>
      </Example>
      <Example title="Presence">
        <div className="row">
          <Avatar name="Ada Lovelace" presence="online" />
          <Avatar name="Grace Hopper" presence="away" />
          <Avatar name="Alan Turing" presence="busy" />
          <Avatar name="Katherine Johnson" presence="offline" />
          <Avatar name="Margaret Hamilton" presence="online" size="lg" src="https://i.pravatar.cc/80?img=32" />
        </div>
      </Example>
      <Example title="Emoji, icon and photo, up to 2xl">
        <div className="row"><Avatar name="Launch" emoji="🚀" shape="rounded" /><Avatar name="Acme" icon="building2" shape="square" size="lg" /><Avatar name="Pug" src="/images/pug.jpg" size="xl" /><Avatar name="Ada Lovelace" size="2xl" badge={<Icon name="star" />} /></div>
      </Example>
      <Example title="In a list">
        <List bordered>
          <ListItem label={<span className="row"><Avatar name="Ada Lovelace" size="sm" presence="online" />Ada Lovelace</span>} trailing={<Badge color="primary">Owner</Badge>} />
          <ListItem label={<span className="row"><Avatar name="Grace Hopper" size="sm" presence="away" />Grace Hopper</span>} trailing="Editor" />
        </List>
      </Example>
    </Grid>
  ),
  "avatar-group": () => (
    <>
      <States slug="avatar-group" min={160} more={{ "No counter": { counter: false, max: 3 } }} />
      <div className="row">
        <AvatarGroup size="xs">
          <Avatar name="Ada Lovelace" />
          <Avatar name="Grace Hopper" />
          <Avatar name="Alan Turing" />
        </AvatarGroup>
        <AvatarGroup size="sm">
          <Avatar name="Ada Lovelace" />
          <Avatar name="Grace Hopper" />
          <Avatar name="Alan Turing" />
        </AvatarGroup>
        <AvatarGroup max={3}>
          <Avatar name="Ada Lovelace" src="https://i.pravatar.cc/80?img=5" />
          <Avatar name="Grace Hopper" />
          <Avatar name="Alan Turing" src="https://i.pravatar.cc/80?img=8" />
          <Avatar name="Katherine Johnson" />
          <Avatar name="Margaret Hamilton" />
        </AvatarGroup>
        <AvatarGroup size="lg">
          <Avatar name="Ada Lovelace" presence="online" />
          <Avatar name="Grace Hopper" presence="away" />
        </AvatarGroup>
      </div>
      <div className="row"><AvatarGroup size="sm" max={4}>{team.map((n) => <Avatar key={n} name={n} />)}</AvatarGroup><Text size="sm" tone="muted">5 people are viewing this page</Text></div>
    </>
  ),
  "date-avatar": () => (
    <>
      <States slug="date-avatar" min={200} more={{ Circle: { shape: "circle" }, Square: { shape: "square" } }} />
      <Grid>
        <Example title="Upcoming events">
          <List bordered size="md">
            <ListItem leading={<DateAvatar date="2026-10-29T12:00" size="lg" />} label="Cupping session" description="10:00 to 11:30, Sensory lab" />
            <ListItem leading={<DateAvatar date="2026-11-03T12:00" size="lg" />} label="Roasting basics" description="14:00 to 16:00, Room 2" />
          </List>
        </Example>
      </Grid>
    </>
  ),
  "data-list": () => (
    <Grid min={340}>
      <Example title="Text, badges, links">
        <DataList
          items={[
            { label: "Status", value: <Badge color="success" dot>Active</Badge> },
            { label: "Owner", value: <span className="row"><Avatar name="Ada Lovelace" size="xs" />Ada Lovelace</span> },
            { label: "Created", value: "March 2, 2021" },
            { label: "Repository", value: <a className="link" href="#">analytical-coffee/brew-guides</a> },
            { label: "A much longer label that gets capped", value: "The label column stops at its max width and wraps." },
          ]}
        />
      </Example>
      <Example title="Aligned to the end, divided">
        <Card>
          <DataList
            align="end"
            divided
            items={[
              { label: "Subtotal", value: "$128.00" },
              { label: "Shipping", value: "$9.50" },
              { label: "Tax", value: "$11.00" },
              { label: <strong>Total</strong>, value: <strong>$148.50</strong> },
            ]}
          />
        </Card>
      </Example>
      <Example title="Small">
        <DataList
          size="sm"
          items={[
            { label: "Brewer", value: "V60" },
            { label: "Dose", value: "15 g" },
            { label: "Water", value: "250 g at 96°C" },
            { label: "Time", value: "2:45" },
          ]}
        />
      </Example>
      <Example title="Icons and a larger gap">
        <DataList
          gap="lg"
          items={[
            { icon: "user", label: "Assignee", value: <span className="row"><Avatar name="Grace Hopper" size="xs" />Grace Hopper</span> },
            { icon: "calendar", label: "Due", value: "Friday, March 20" },
            { icon: "file", label: "Attachments", value: "3 files" },
            { icon: "settings", label: "Priority", value: <Badge color="warning" dot>High</Badge> },
          ]}
        />
      </Example>
      <Example title="Editable rows" note="DataListItem children, even heights">
        <Card>
          <DataList even labelWidth="96px">
            <DataListItem icon="circleDashed" label="Status"><Select size="sm" aria-label="Status" options={["In progress", "In review", "Done"].map((s) => ({ value: s, label: s }))} /></DataListItem>
            <DataListItem icon="user" label="Assignee"><Button size="sm" variant="ghost" leading={<Avatar name="Ada Lovelace" size="xs" />}>Ada Lovelace</Button></DataListItem>
            <DataListItem icon="tag" label="Labels"><span className="row"><Token size="sm" label="Design" /><Token size="sm" label="Bug" /></span></DataListItem>
          </DataList>
        </Card>
      </Example>
    </Grid>
  ),
  table: TableExamples,
  attachment: () => (
    <Grid min={300}>
      <Example title="File and image"><div className="row"><Attachment attachment={{ id: "1", type: "file", name: "pour-over-recipe.pdf", size: "120 KB" }} /><Attachment attachment={{ id: "2", type: "image", name: "valley.jpg", url: "/images/valley.jpg" }} /></div></Example>
      <Example title="Small"><div className="row"><Attachment size="sm" attachment={{ id: "1", type: "file", name: "brew-log.csv", size: "4 KB" }} /><Attachment size="sm" attachment={{ id: "2", type: "image", name: "pug.jpg", url: "/images/pug.jpg" }} /></div></Example>
      <Example title="Removable"><div className="row"><Attachment attachment={{ id: "1", type: "file", name: "contract.docx", size: "88 KB" }} onRemove={() => {}} /><Attachment attachment={{ id: "2", type: "image", name: "fjord.jpg", url: "/images/fjord.jpg" }} onRemove={() => {}} /></div></Example>
      <Example title="Uploading"><div className="row"><Attachment attachment={{ id: "1", type: "file", name: "interviews.zip", size: "48 MB", uploading: 65 }} /><Attachment attachment={{ id: "2", type: "image", name: "strawberries.jpg", url: "/images/strawberries.jpg", uploading: true }} /></div></Example>
      <Example title="Failed"><div className="row"><Attachment attachment={{ id: "1", type: "file", name: "budget.xlsx", size: "2 MB", error: "Upload failed" }} onRetry={() => toast("Trying again")} onRemove={() => {}} /></div></Example>
    </Grid>
  ),
  "attachment-list": () => <States slug="attachment-list" min={340} more={{ Small: { size: "sm", count: 5 } }} />,
  "sortable-list": () => <States slug="sortable-list" min={320} />,
  "infinite-scroll": () => <Grid min={320}><Example title="Ends with a message"><Card size="sm"><States slug="infinite-scroll" /></Card></Example><Example title="Ends silently"><Card size="sm"><States slug="infinite-scroll" skip more={{ Messages: { end: false } }} /></Card></Example></Grid>,
  "event-calendar": () => (
    <States slug="event-calendar" skip min={2000} more={{
      "Month, shaded weekends": { weekends: "shade", addOnClick: true },
      "Week": { view: "week", addOnClick: true },
      "Work week with custom cards": { view: "week", weekends: "hide", customCards: true, addOnClick: true, start: 8, end: 14 },
      "Day": { view: "day", addOnClick: true, start: 8, end: 17 },
    }} />
  ),
  timeline: () => (
    <div className="stack">
      <Example title="Roadmap" note="drag Onboarding flows and what depends on it follows"><TimelineExample /></Example>
      <Example title="Read only, by month, no groups"><Timeline items={timelineItems().slice(0, 5)} defaultView="month" rowHeader="Task" /></Example>
    </div>
  ),
  "relative-time": () => (
    <>
      <States slug="relative-time" min={140} more={{ "Always a number": { date: "Yesterday", numeric: "always" }, French: { date: "Minutes", locale: "fr" }, "No tooltip": { date: "Future", hideTooltip: true } }} />
      <Grid><Example title="In a sentence"><Text size="sm" tone="muted">Last deploy by Grace Hopper, <RelativeTime date={loadedAt - 47 * minute} /></Text></Example></Grid>
    </>
  ),
  "activity-feed": () => (
    <>
      <States slug="activity-feed" min={360} more={{ "Not grouped": { groupByDay: false } }} />
      <Grid min={360}>
        <Example title="Icons only">
          <Card title="Deploys">
            <ActivityFeed groupByDay={false} aria-label="Deploys" events={[
              { id: "1", icon: "loader", color: "primary", verb: "Building", target: <code className="code">a1f9c02</code>, time: new Date(loadedAt - minute) },
              { id: "2", icon: "checkCircle", color: "success", verb: "Deployed", target: <code className="code">b7c21d4</code>, time: new Date(loadedAt - 52 * minute) },
              { id: "3", icon: "xCircle", color: "danger", verb: "Build failed", target: <code className="code">c3e8f10</code>, time: new Date(loadedAt - 65 * minute), content: <Text size="sm" tone="muted">2 type errors in checkout.ts</Text> },
            ]} />
          </Card>
        </Example>
      </Grid>
    </>
  ),
  "member-list": () => <States slug="member-list" min={2000} more={{ "No pending invites": { pending: false } }} />,
  "compare-slider": () => <States slug="compare-slider" min={360} more={{ "Starts at 25, no labels": { labels: false, defaultValue: 25 } }} />,
  "image-viewer": () => <States slug="image-viewer" min={360} more={{ Portraits: { aspect: "portrait" } }} />,
};
