"use client";

import { useState } from "react";
import {
  ActivityFeed, AppShell, AreaChart, Autocomplete, Avatar, Badge, Button, Card, CommandPalette, DataList, DateRangePicker, DonutChart, Drawer, Dropdown,
  EmptyState, Field, FilterBar, HoverCard, Input, Kbd, List, ListDivider, ListItem, ListSection, Modal, NotificationCenter, NumberInput, Pagination, Progress, Radio, SideNav, StatTile,
  Table, Text, TextPair, dateRangePresets, toast, type Column, type DateRange, type Filter,
} from "@/components";
import { chartPlans, chartRevenue, demoActivity, demoCommands, demoFilterFields, demoNotifications, saasStats, usdCompact } from "@/docs/demos";
import { at, people, personOptions, shortDate } from "./data";

type Deal = { id: string; company: string; contact: string; stage: string; owner: string; value: number; chance: number; close: Date };
const stages = [{ value: "new", label: "New", color: "default" }, { value: "demo", label: "Demo", color: "primary" }, { value: "proposal", label: "Proposal", color: "warning" }, { value: "won", label: "Won", color: "success" }] as const;
const deals: Deal[] = [
  { id: "arbor", company: "Arbor Health", contact: "Priya Raman", stage: "proposal", owner: people[0], value: 48000, chance: 70, close: at(6) },
  { id: "quarry", company: "Quarry Stone", contact: "Tomás Reyes", stage: "demo", owner: people[1], value: 32500, chance: 45, close: at(14) },
  { id: "vela", company: "Vela Marine", contact: "Ingrid Solberg", stage: "won", owner: people[0], value: 61000, chance: 100, close: at(-2) },
  { id: "summit", company: "Summit Outdoor", contact: "Marcus Webb", stage: "new", owner: people[2], value: 18900, chance: 20, close: at(32) },
  { id: "juniper", company: "Juniper Foods", contact: "Hana Kim", stage: "proposal", owner: people[3], value: 27400, chance: 60, close: at(9) },
  { id: "cobalt", company: "Cobalt Rail", contact: "Lena Fischer", stage: "demo", owner: people[1], value: 74200, chance: 40, close: at(21) },
];
const fields = [{ key: "stage", label: "Stage", icon: "circleDashed" as const, options: stages.map(({ value, label }) => ({ value, label })) }, { ...demoFilterFields[1], key: "owner", label: "Owner", options: personOptions }];
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const Stage = ({ value }: { value: string }) => { const s = stages.find((x) => x.value === value)!; return <Badge variant="flat" color={s.color} dot>{s.label}</Badge>; };

export function Sales() {
  const [page, setPage] = useState("Pipeline");
  const [period, setPeriod] = useState<DateRange | null>(() => dateRangePresets[1].range());
  const [filters, setFilters] = useState<Filter[]>([{ field: "stage", values: ["demo", "proposal", "won"] }]);
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState(demoNotifications);
  const [palette, setPalette] = useState(false);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [tablePage, setTablePage] = useState(1);

  const allows = (field: string, v: string) => { const f = filters.find((x) => x.field === field); return !f?.values.length || f.values.includes(v); };
  const rows = deals.filter((d) => allows("stage", d.stage) && allows("owner", d.owner) && d.company.toLowerCase().includes(search.toLowerCase()));
  const deal = deals.find((d) => d.id === openId);

  const columns: Column<Deal>[] = [
    { key: "company", header: "Company", width: 220, flex: true, render: (d, _i, { anchor }) => (
      <HoverCard anchor={anchor} side="bottom" align="start" content={<TextPair leading={<Avatar name={d.company} shape="square" />} title={d.company} description={`${d.contact} · ${usd(d.value)}`} />}>
        <Button variant="ghost" size="sm" style={{ marginInlineStart: "calc(var(--button-h-padding) * -1)" }} leading={<Avatar name={d.company} shape="square" size="xs" />} onClick={() => setOpenId(d.id)}>{d.company}</Button>
      </HoverCard>
    ) },
    { key: "contact", header: "Contact", width: 140 },
    { key: "stage", header: "Stage", width: 120, render: (d) => <Stage value={d.stage} /> },
    { key: "owner", header: "Owner", width: 170, render: (d) => <span className="row" style={{ flexWrap: "nowrap" }}><Avatar name={d.owner} size="xs" />{d.owner}</span> },
    { key: "chance", header: "Chance", width: 110, render: (d) => <Progress size="sm" value={d.chance} color={d.chance === 100 ? "success" : "primary"} label={`${d.chance}% likely`} /> },
    { key: "value", header: "Value", width: 100, align: "end", mono: true, render: (d) => usd(d.value) },
    { key: "actions", header: "", width: "auto", noMenu: true, render: (d) => (
      <Dropdown size="sm" variant="ghost" icon="more" hideChevron align="right" triggerLabel={`Actions for ${d.company}`}>
        <ListItem icon="panelRightOpen" label="Open" onClick={() => setOpenId(d.id)} />
        <ListItem icon="mail" label="Email contact" onClick={() => toast(`Draft to ${d.contact}`)} />
        <ListDivider />
        <ListItem icon="archive" label="Archive" danger onClick={() => toast(`${d.company} archived`)} />
      </Dropdown>
    ) },
  ];

  const nav = (icon: "chartLine" | "inbox" | "building2" | "users" | "calendarCheck", label: string, count?: string) => <ListItem icon={icon} label={label} trailing={count && <Badge>{count}</Badge>} selected={page === label} onClick={() => setPage(label)} />;
  return (
    <AppShell
      landmarks={false}
      nav={
        <SideNav
          aria-label="Ledgerline"
          collapsible
          header={<Text as="p" size="lg" weight="bold">Ledgerline</Text>}
          callout={<Card size="sm" title="Quarter goal" titleSize="md" trailing={<Badge variant="flat" color="success">On track</Badge>}><div className="stack stack--tight"><Progress value={78} color="success" label="Quarter goal" /><Text size="sm" tone="muted">$312K of $400K</Text></div></Card>}
          footer={
            <Dropdown className="grow" side="top" trigger={(props) => <Button {...props} variant="ghost" block leading={<Avatar name={people[0]} size="sm" />} trailingIcon="chevronsUpDown">{people[0]}</Button>}>
              <ListItem icon="user" label="Profile" />
              <ListItem icon="settings" label="Settings" />
              <ListDivider />
              <ListItem icon="logOut" label="Log out" />
            </Dropdown>
          }
        >
          <List>
            <ListSection>{nav("chartLine", "Pipeline")}{nav("inbox", "Inbox", "4")}{nav("building2", "Companies")}{nav("users", "Contacts")}{nav("calendarCheck", "Tasks", "7")}</ListSection>
            <ListSection title="Saved views"><ListItem icon="flame" label="Closing this week" onClick={() => setFilters([{ field: "stage", values: ["proposal"] }])} /><ListItem icon="user" label="My deals" onClick={() => setFilters([{ field: "owner", values: [people[0]] }])} /><ListItem icon="trophy" label="Won" onClick={() => setFilters([{ field: "stage", values: ["won"] }])} /></ListSection>
          </List>
        </SideNav>
      }
      header={
        <>
          <Button size="sm" icon="search" trailing={<Kbd keys={["⌘", "K"]} />} onClick={() => setPalette(true)}>Search or run a command</Button>
          <span className="grow" />
          <NotificationCenter size="sm" notifications={notes} onReadChange={(id, read) => setNotes((all) => all.map((n) => (n.id === id ? { ...n, read } : n)))} onReadAll={() => setNotes((all) => all.map((n) => ({ ...n, read: true })))} onDismiss={(id) => setNotes((all) => all.filter((n) => n.id !== id))} />
          <Button size="sm" variant="fill" color="primary" icon="plus" onClick={() => setCreating(true)}>New deal</Button>
        </>
      }
    >
      <div className="stack">
        <div className="row">
          <TextPair size="title" title={page} description="Open deals and revenue across the team." className="grow" />
          <DateRangePicker aria-label="Period" value={period} onChange={setPeriod} presets={dateRangePresets} />
          <Button icon="download" onClick={() => toast("Export started")}>Export</Button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "var(--layout-gap)" }}>
          <StatTile label="Revenue" value="$117.6K" delta={12.4} caption="vs. last month" trend={saasStats.revenue} />
          <StatTile label="Open pipeline" value="$262K" delta={4.1} caption="vs. last month" trend={[61, 63, 62, 66, 70, 72, 77, 83]} trendColor="primary" />
          <StatTile label="Win rate" value="31%" delta={2.2} deltaSuffix=" pts" caption="vs. last month" trend={[24, 26, 25, 28, 27, 29, 30, 31]} trendVariant="bars" />
          <StatTile label="Churn" value="3.2%" delta={-0.4} deltaSuffix=" pts" invert caption="vs. last month" trend={saasStats.churn} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: "var(--layout-gap)" }}>
          <Card><AreaChart title="Revenue by plan" data={chartRevenue} index="month" series={chartPlans} stacked formatter={usdCompact} height={184} annotations={[{ y: 110000, label: "Goal", color: "success" }, { x: "Apr", label: "New pricing", color: "primary" }]} /></Card>
          <Card><DonutChart title="Pipeline by stage" index="name" data={[{ name: "Deals", new: 24, demo: 41, proposal: 28, won: 19 }]} series={stages.map((s) => ({ key: s.value, label: s.label }))} centerValue="112" centerLabel="Deals" legendPosition="right" height={156} /></Card>
        </div>
        <FilterBar fields={fields} filters={filters} onChange={setFilters} search={search} onSearchChange={setSearch} searchPlaceholder="Search deals…" trailing={<Pagination variant="compact" page={tablePage} onPageChange={setTablePage} total={112} pageSize={20} />} />
        {rows.length
          ? <Table columns={columns} rows={rows} rowKey={(d) => d.id} rowAnchors selectable fill compact />
          : <EmptyState bordered size="sm" icon="search" title="No deals match" description="Try another stage or owner." actions={<Button size="sm" onClick={() => { setFilters([]); setSearch(""); }}>Clear filters</Button>} />}
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} commands={demoCommands} placeholder="Search or run a command…" />
      <Modal open={creating} onClose={() => setCreating(false)} title="New deal" description="It starts in the New stage." footer={<><Button variant="ghost" onClick={() => setCreating(false)}>Cancel</Button><Button variant="fill" color="primary" onClick={() => { setCreating(false); toast({ title: "Deal added", color: "success" }); }}>Add deal</Button></>}>
        <div className="stack">
          <Field label="Company"><Input placeholder="Arbor Health" /></Field>
          <Field label="Owner"><Autocomplete options={personOptions} openOnFocus placeholder="Pick a teammate" /></Field>
          <Field label="Value"><NumberInput unit="USD" min={0} step={500} defaultValue={5000} /></Field>
          <div className="row"><Text size="sm" tone="muted" className="grow">Billed</Text><Radio name="ledgerline-billed" label="Monthly" defaultChecked /><Radio name="ledgerline-billed" label="Yearly" /></div>
        </div>
      </Modal>
      <Drawer open={!!deal} onClose={() => setOpenId(null)} header={deal && <TextPair leading={<Avatar name={deal.company} shape="square" />} title={deal.company} description={deal.contact} />} aria-label="Deal" footer={<Button variant="fill" color="primary" onClick={() => setOpenId(null)}>Done</Button>}>
        {deal && (
          <div className="stack">
            <DataList items={[{ label: "Stage", value: <Stage value={deal.stage} /> }, { label: "Value", value: usd(deal.value) }, { label: "Owner", value: deal.owner }, { label: "Closes", value: shortDate(deal.close) }]} />
            <ActivityFeed events={demoActivity} />
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
