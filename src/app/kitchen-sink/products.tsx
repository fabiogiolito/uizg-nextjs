"use client";

import { useState, type ReactNode } from "react";
import {
  ActivityFeed, AreaChart, AudioPlayer, Avatar, AvatarGroup, AvatarInput, Badge, BarChart, Breadcrumbs, Button, Calendar, Card, Chat, Checkbox,
  CircularProgress, CodeBlock, CopyButton, DataList, DataListItem, DateAvatar, DatePicker, DateRangePicker, DocumentTabs, DonutChart, EmptyState,
  EventCalendar, Field, FilterBar, Gauge, ImageViewer, Input, List, ListItem, Markdown, MenuBar, NumberInput, OneTimeCodeInput, Pagination, Pane, Panes,
  PasswordInput, PhoneInput, Progress, Rating, Segmented, SortableList, StatTile, StatusBar, StatusBarItem, Steps, Switch, Text, TextPair, Textarea,
  TimePicker, TitleBar, ToggleButton, TokenInput, Tree, confirm, dateRangePresets, toast, type CalendarEvent, type ChatMessage, type DateRange,
  type Filter,
} from "@/components";
import { chartDevices, chartDeviceSeries, chartRequests, chartRequestSeries, chartRevenue, chartPlans, compact, demoActivity, demoFilterFields, saasStats, usdCompact } from "@/docs/demos";
import { appMenus } from "./sample";
import { Grid } from "./lib";

/* Small screens built from the components, as an app would. */

function Dashboard() {
  const [period, setPeriod] = useState<DateRange | null>(() => dateRangePresets[1].range());
  return (
    <div className="stack">
      <div className="row">
        <div className="grow" style={{ minWidth: 200 }}><TextPair size="title" title="Overview" description="How the shop did, compared with the period before." /></div>
        <DateRangePicker aria-label="Period" value={period} onChange={setPeriod} presets={dateRangePresets} />
        <Button icon="download">Export</Button>
      </div>
      <Grid min={200}>
        <StatTile label="Revenue" value="$117.6K" delta={12.4} caption="vs. last month" trend={saasStats.revenue} />
        <StatTile label="Active customers" value="8,270" delta={4.1} caption="vs. last month" trend={[61, 63, 62, 66, 70, 72, 77, 83]} trendColor="primary" />
        <StatTile label="Churn" value="3.2%" delta={-0.4} deltaSuffix=" pts" invert caption="vs. last month" trend={saasStats.churn} />
        <StatTile label="Response time" value="1h 42m" delta={9} invert caption="vs. last month" trend={[70, 74, 72, 80, 88, 92, 97, 102]} trendVariant="bars" />
      </Grid>
      <Grid min={380}>
        <Card><BarChart title="Revenue" description="Monthly recurring, by plan" data={chartRevenue} index="month" series={chartPlans} stacked formatter={usdCompact} annotations={[{ y: 110000, label: "Target" }]} /></Card>
        <Card><AreaChart title="Requests today" description="By hour" data={chartRequests} index="hour" series={chartRequestSeries} xAxis="ends" formatter={compact} /></Card>
      </Grid>
      <Grid min={300}>
        <Card><DonutChart title="Devices" data={chartDevices} index="period" series={chartDeviceSeries} centerValue="10.9K" centerLabel="Sessions" formatter={compact} height={180} /></Card>
        <Card title="Storage" description="Resets on April 1" trailing={<Badge color="warning">82%</Badge>}><div className="stack"><div className="row" style={{ justifyContent: "center" }}><Gauge value={82} unit="%" thresholds={[{ at: 70, color: "warning" }, { at: 90, color: "danger" }]} label="Storage" /></div><Button block>Upgrade plan</Button></div></Card>
        <Card title="Recent activity"><ActivityFeed events={demoActivity.slice(0, 2)} groupByDay={false} /></Card>
      </Grid>
    </div>
  );
}

function Settings() {
  const [dirty, setDirty] = useState(false);
  const [asked, setAsked] = useState("");
  return (
    <Grid min={380}>
      <Card title="Profile" description="This is how teammates see you." footer={<><Text size="sm" tone="muted" className="grow">{dirty ? "Unsaved changes" : "Everything is saved"}</Text><Button variant="fill" color="primary" disabled={!dirty} onClick={() => { setDirty(false); toast({ title: "Profile saved", color: "success" }); }}>Save</Button></>}>
        <div className="stack" onChange={() => setDirty(true)}>
          <div className="row"><AvatarInput name="Profile photo" defaultValue="/images/pug.jpg" size="xl" crop onChange={() => setDirty(true)} /><TextPair title="Profile photo" description="PNG or JPG, up to 5 MB." /></div>
          <Field label="Full name"><Input defaultValue="Ada Lovelace" /></Field>
          <Field label="Username"><Input prepend="roastery.com/" defaultValue="ada" trailing={<Badge color="success" icon="check">Available</Badge>} /></Field>
          <Field label="Phone"><PhoneInput defaultValue="+447911123456" /></Field>
          <Field label="Bio" hint="Shown on your public profile."><Textarea defaultValue="Head of Brewing. Runs the sensory lab." /></Field>
        </div>
      </Card>
      <div className="stack">
        <Card title="Notifications">
          <div className="stack">
            <div className="row"><TextPair title="Mentions" description="When someone writes your name." className="grow" /><Switch aria-label="Mentions" defaultChecked /></div>
            <div className="row"><TextPair title="Weekly summary" description="Every Monday at 9:00." className="grow" /><Switch aria-label="Weekly summary" defaultChecked /></div>
            <div className="row"><TextPair title="Product news" className="grow" /><Switch aria-label="Product news" /></div>
          </div>
        </Card>
        <Card title="Usage" description="Pro plan" trailing={<Button size="sm">Change plan</Button>}>
          <div className="stack">
            <div className="stack stack--tight"><div className="row"><Text size="sm" className="grow">Build minutes</Text><Text size="sm" tone="muted" numeric>760 / 1,000</Text></div><Progress value={76} segments={12} color="success" thresholds={[{ at: 70, color: "warning" }, { at: 90, color: "danger" }]} label="Build minutes" /></div>
            <div className="stack stack--tight"><div className="row"><Text size="sm" className="grow">Seats</Text><Text size="sm" tone="muted" numeric>12 / 20</Text></div><Progress value={12} max={20} color="primary" label="Seats" /></div>
          </div>
        </Card>
        <Card variant="surface" title="Delete workspace" description="Projects, files and members are removed for good." trailing={<Button color="danger" onClick={async () => setAsked((await confirm({ title: "Delete workspace?", description: "This cannot be undone.", confirmLabel: "Delete workspace", danger: true, requireText: "roastery" })) ? "Deleted (not really)" : "Nothing was deleted")}>Delete…</Button>}>
          {asked && <Text size="sm" tone="muted" role="status">{asked}</Text>}
        </Card>
      </div>
    </Grid>
  );
}

const today = new Date();
const at = (day: number, hour: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + day, 0, hour * 60);
const busy = [[0, 9, 10, "Standup", "primary"], [0, 11, 12.5, "Cupping session", "success"], [0, 14, 15, "Supplier call", "warning"]] as const;

function Scheduling() {
  const [day, setDay] = useState(at(0, 0));
  const [time, setTime] = useState<string | null>("10:30");
  return (
    <Grid min={320}>
      <Card title="Book a tasting" description="45 minutes, Sensory lab">
        <div className="stack">
          <Calendar value={day} onChange={setDay} min={at(0, 0)} isDateDisabled={(d) => d.getDay() === 0} />
          <Field label="Start time" hint="Times are in your time zone."><TimePicker block value={time} onChange={setTime} step={15} /></Field>
          <Field label="Guests"><TokenInput openOnFocus placeholder="Add a guest…" options={["Ada Lovelace", "Grace Hopper", "Alan Turing"].map((n) => ({ value: n, label: n }))} defaultValue={[{ value: "Ada Lovelace", label: "Ada Lovelace" }]} /></Field>
          <Button block variant="fill" color="primary" disabled={!time} onClick={() => toast({ title: "Tasting booked", description: `${day.toLocaleDateString()} at ${time}`, color: "success" })}>Book</Button>
        </div>
      </Card>
      <div className="stack">
        <Card title="Coming up">
          <List bleed size="md">
            {[[1, "Roasting basics", "14:00, Room 2"], [3, "Shop review", "11:00, Room 1"], [6, "Quarterly planning", "9:30, Zoom"]].map(([d, label, where]) => (
              <ListItem key={label} leading={<DateAvatar date={at(Number(d), 12)} size="lg" />} label={label} description={where} trailing={<AvatarGroup size="xs" max={2}>{["Ada Lovelace", "Grace Hopper", "Alan Turing"].map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>} />
            ))}
          </List>
        </Card>
        <EventCalendar defaultView="day" hours={{ start: 8, end: 16 }} events={busy.map(([d, from, to, title, color], i): CalendarEvent => ({ id: String(i), title, color, start: at(d, from), end: at(d, to) }))} />
      </div>
    </Grid>
  );
}

function TeamChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "1", direction: "incoming", name: "Grace Hopper", time: at(0, 9.2), content: "The new roast is ready to taste.", attachments: [{ id: "a", type: "image", name: "strawberries.jpg", url: "/images/strawberries.jpg" }], reactions: [{ emoji: "🎉", count: 2, users: ["Ada Lovelace", "Alan Turing"] }] },
    { id: "2", direction: "outgoing", name: "You", time: at(0, 9.3), content: "On my way. @Alan Turing are you joining?", mentions: ["@Alan Turing"] },
    { id: "3", direction: "incoming", name: "Alan Turing", time: at(0, 9.4), content: <AudioPlayer src="/media/sample-audio.mp3" size="sm" label="Voice message" /> },
  ]);
  return (
    <Card sections style={{ height: 520 }}>
      <Card sizeY="sm">
        <div className="row"><AvatarGroup size="sm">{["Grace Hopper", "Alan Turing"].map((n) => <Avatar key={n} name={n} />)}</AvatarGroup><TextPair title="Tasting room" description="3 members, 2 online" className="grow" /><Button size="sm" variant="ghost" icon="phone" aria-label="Call" /><Button size="sm" variant="ghost" icon="more" aria-label="More" /></div>
      </Card>
      <Card grow>
        <Chat grow messages={messages.map((m) => ({ ...m, avatar: m.direction === "incoming" ? <Avatar size="sm" name={String(m.name)} /> : undefined }))} mentions={[{ trigger: "@", items: ["Grace Hopper", "Alan Turing"].map((n) => ({ value: n, label: n, icon: "user" })) }]} placeholder="Message Tasting room" onSend={(content, attachments, mentions) => setMessages((all) => [...all, { id: String(all.length + 1), direction: "outgoing", name: "You", time: new Date(), content, attachments, mentions }])} />
      </Card>
    </Card>
  );
}

type Subtask = { id: string; label: string; done: boolean };
function Issue() {
  const [subtasks, setSubtasks] = useState<Subtask[]>([{ id: "1", label: "Reproduce on Safari", done: true }, { id: "2", label: "Round after summing", done: false }, { id: "3", label: "Add a test", done: false }]);
  const [starred, setStarred] = useState(true);
  return (
    <Card sections style={{ height: 520 }}>
      <Card sizeY="sm"><div className="row"><div className="grow"><Breadcrumbs items={[{ label: "Checkout", icon: "folder", onClick: () => {} }, { label: "CHK-214" }]} /></div><ToggleButton size="sm" variant="ghost" icon="star" aria-label="Star" pressed={starred} onPressedChange={setStarred} /><CopyButton size="sm" variant="ghost" value="https://example.com/CHK-214" aria-label="Copy link" /></div></Card>
      <Card grow>
        <div className="stack">
          <Text as="p" size="title">Invoice total is off by a cent</Text>
          <DataList even size="sm">
            <DataListItem icon="circleDashed" label="Status"><Badge color="primary" dot>In progress</Badge></DataListItem>
            <DataListItem icon="user" label="Assignee"><span className="row"><Avatar name="Grace Hopper" size="xs" />Grace Hopper</span></DataListItem>
            <DataListItem icon="calendar" label="Due"><DatePicker size="sm" aria-label="Due date" defaultValue={at(4, 0)} /></DataListItem>
          </DataList>
          <Markdown>{"Three items at `$0.335` each show **$1.01** in the cart but $1.00 on the invoice.\n\n> Seen by 4 customers this week."}</Markdown>
          <div className="stack stack--tight">
            <div className="row"><Text size="sm" weight="medium" className="grow">Subtasks</Text><CircularProgress size="xs" value={subtasks.filter((s) => s.done).length} max={subtasks.length} color="success" label="Subtasks done" /></div>
            <SortableList aria-label="Subtasks" items={subtasks} getId={(s) => s.id} getLabel={(s) => s.label} onReorder={setSubtasks} handle renderItem={(s, { handleProps }) => <div className="row"><Button {...handleProps} /><Checkbox label={s.label} checked={s.done} onChange={(e) => setSubtasks((all) => all.map((x) => (x.id === s.id ? { ...x, done: e.target.checked } : x)))} /></div>} />
          </div>
        </div>
      </Card>
    </Card>
  );
}

function SignUp() {
  const [sent, setSent] = useState(false);
  return (
    <Card title={sent ? "Check your email" : "Create your account"} description={sent ? "We sent a 6-digit code to ada@example.com." : "Free for 14 days, no card needed."} trailing={<Steps total={2} current={sent ? 2 : 1} />}>
      {sent ? (
        <div className="stack">
          <OneTimeCodeInput aria-label="Verification code" onComplete={() => { toast({ title: "Welcome!", color: "success" }); setSent(false); }} />
          <div><Button variant="ghost" icon="arrowLeft" onClick={() => setSent(false)}>Use another email</Button></div>
        </div>
      ) : (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <Field label="Work email"><Input type="email" icon="mail" required defaultValue="ada@example.com" /></Field>
          <Field label="Password"><PasswordInput strength defaultValue="correct-horse" /></Field>
          <Checkbox label="Send me brewing tips" defaultChecked />
          <Button type="submit" block variant="fill" color="primary">Create account</Button>
        </form>
      )}
    </Card>
  );
}

function ProductPage() {
  const [size, setSize] = useState("250");
  return (
    <Card>
      <div className="stack">
        <ImageViewer images={[{ src: "/images/strawberries.jpg", alt: "Rows of ripe strawberries" }]} size="lg" aspect="landscape" />
        <div className="row"><TextPair size="title" title="Strawberry Fields" description="Washed Ethiopian, light roast" className="grow" /><Text size="title" numeric>${size === "250" ? 18 : 62}</Text></div>
        <Rating readOnly value={4.3} label="4.3 (128 reviews)" aria-label="Rating" />
        <Segmented block aria-label="Size" value={size} onChange={setSize} items={[{ value: "250", label: "250 g" }, { value: "1000", label: "1 kg" }]} />
        <div className="row" style={{ flexWrap: "nowrap" }}><NumberInput aria-label="Quantity" min={1} max={12} defaultValue={1} /><Button block variant="fill" color="primary" icon="shoppingCart" onClick={() => toast({ title: "Added to cart", color: "success" })}>Add to cart</Button></div>
      </div>
    </Card>
  );
}

function IssueList() {
  const [filters, setFilters] = useState<Filter[]>([{ field: "status", values: ["open"] }]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const issues = ["Invoice total is off by a cent", "Search misses accented names", "Export stops at 10,000 rows", "Dark mode logo is blurry"].filter((t) => t.toLowerCase().includes(search.toLowerCase()));
  return (
    <Card>
      <div className="stack">
        <FilterBar fields={demoFilterFields} filters={filters} onChange={setFilters} search={search} onSearchChange={setSearch} searchPlaceholder="Search issues…" />
        {issues.length ? (
          <List bleed size="md">{issues.map((t, i) => <ListItem key={t} icon="circleDashed" label={t} description={`CHK-${214 - i * 7}`} trailing={<span className="row" style={{ flexWrap: "nowrap" }}><Badge variant="flat" color={(["danger", "warning", "default", "default"] as const)[i]}>{["Urgent", "High", "Low", "Low"][i]}</Badge><Avatar size="xs" name={["Grace Hopper", "Ada Lovelace", "Alan Turing", "Radia Perlman"][i]} /></span>} />)}</List>
        ) : <EmptyState size="sm" icon="search" title={`No issues match “${search}”`} actions={<Button size="sm" onClick={() => setSearch("")}>Clear search</Button>} />}
        <Pagination page={page} onPageChange={setPage} total={86} pageSize={20} variant="compact" />
      </div>
    </Card>
  );
}

const sources = { tokens: ":root {\n  --radius: 6px;\n  --space-unit: 4px;\n}", button: "export function Save() {\n  return <Button variant=\"fill\">Save</Button>;\n}" };
function EditorWindow() {
  const [file, setFile] = useState("button");
  const [open, setOpen] = useState(["button", "tokens"]);
  const names: Record<string, string> = { button: "Save.tsx", tokens: "tokens.css" };
  const show = (id: string) => { if (!(id in names)) return; setOpen((o) => (o.includes(id) ? o : [...o, id])); setFile(id); };
  const close = (id: string) => { const rest = open.filter((x) => x !== id); setOpen(rest); if (id === file) setFile(rest[0] ?? ""); };
  return (
    <Card size="sm" style={{ padding: 0, overflow: "hidden" }}>
      <TitleBar trafficLights leading={<MenuBar aria-label="Editor" menus={appMenus.slice(0, 2)} />} title="roastery" trailing={<Button size="sm" variant="ghost" icon="search" aria-label="Search" />} />
      <div style={{ height: 280 }}>
        <Panes>
          <Pane id="ks-files" label="Files" defaultSize={26} min={110} collapsible>
            <div style={{ padding: "var(--space-2)" }}><Tree aria-label="Files" selected={file} onSelect={show} defaultExpanded={["src"]} items={[{ id: "src", label: "src", icon: "folder", children: [{ id: "button", label: "Save.tsx", icon: "fileCode" }, { id: "tokens", label: "tokens.css", icon: "fileType" }] }]} /></div>
          </Pane>
          <Pane id="ks-editor" label="Editor" min={160}>
            <DocumentTabs aria-label="Open files" items={open.map((id) => ({ value: id, label: names[id], icon: "fileCode", dirty: id === "tokens" }))} value={file} onChange={setFile} onClose={close} />
            <div style={{ padding: "var(--space-3)" }}>{file ? <CodeBlock language={file === "tokens" ? "css" : "tsx"} code={sources[file as keyof typeof sources]} /> : <EmptyState size="sm" icon="file" title="No open files" />}</div>
          </Pane>
        </Panes>
      </div>
      <StatusBar trailing={<StatusBarItem>UTF-8</StatusBarItem>}><StatusBarItem icon="gitBranch">main</StatusBarItem><StatusBarItem icon="checkCheck" color="success">Synced</StatusBarItem></StatusBar>
    </Card>
  );
}

export const products: { id: string; name: string; description: string; Body: () => ReactNode }[] = [
  { id: "dashboard", name: "Dashboard", description: "StatTile, charts, Gauge, DateRangePicker and ActivityFeed.", Body: Dashboard },
  { id: "settings", name: "Settings", description: "Forms, switches, usage and a confirm() before deleting.", Body: Settings },
  { id: "scheduling", name: "Scheduling", description: "Calendar, TimePicker, DateAvatar and EventCalendar.", Body: Scheduling },
  { id: "collaboration", name: "Chat and issue", description: "A team chat beside an issue with subtasks to reorder.", Body: () => <Grid min={380}><TeamChat /><Issue /></Grid> },
  { id: "shop", name: "Sign up and shop", description: "An account form with a code step, and a product to buy.", Body: () => <Grid min={340}><SignUp /><ProductPage /></Grid> },
  { id: "issue-list", name: "Issue list", description: "FilterBar, List, EmptyState and Pagination. Search for something that is not there.", Body: IssueList },
  { id: "editor", name: "Editor window", description: "TitleBar, MenuBar, Panes, Tree, DocumentTabs, CodeBlock and StatusBar.", Body: EditorWindow },
];
