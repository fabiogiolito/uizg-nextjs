"use client";

import { useState, type CSSProperties } from "react";
import {
  AppShell, Avatar, Badge, BarChart, Button, Card, DateRangePicker, Dropdown, FunnelChart, Gauge, Heatmap, HeatmapTable, LineChart, List, ListItem, ListSection, ScatterChart, Segmented, SideNav, Skeleton, Sparkline, Text, TextPair,
  dateRangePresets, toast, type DateRange,
} from "@/components";
import { chartPlatforms, chartSources, chartTraffic, chartUsers, commits, compact, funnelSignup, heatmapCommits, retention, scatterAccounts } from "@/docs/demos";
import css from "./sample-screens.module.css";

const metrics = [
  { name: "Weekly users", value: "8,270", trend: [61, 63, 62, 66, 70, 72, 77, 83], color: "success" },
  { name: "Sessions", value: "41.2K", trend: [38, 36, 39, 40, 37, 41, 40, 41], color: "primary" },
  { name: "Errors", value: "0.4%", trend: [9, 8, 8, 6, 7, 5, 4, 4], color: "danger" },
] as const;

export function Analytics() {
  const [page, setPage] = useState("Overview");
  const [period, setPeriod] = useState<DateRange | null>(() => dateRangePresets[1].range());
  const [as, setAs] = useState("percent");
  const [loading, setLoading] = useState(false);
  const reload = () => { setLoading(true); setTimeout(() => setLoading(false), 1200); };
  const nav = (icon: "layoutDashboard" | "users" | "filter" | "repeat" | "flaskConical" | "databaseZap", label: string) => <ListItem icon={icon} label={label} selected={page === label} onClick={() => setPage(label)} />;
  return (
    <AppShell
      landmarks={false}
      inset
      nav={
        <SideNav aria-label="Pulse" collapsible defaultWidth={212} header={<Text as="p" size="lg" weight="bold">Pulse</Text>} footer={<Button variant="ghost" block leading={<Avatar name="Roastery" emoji="☕" shape="square" size="sm" />}>Roastery app</Button>}>
          <List>
            <ListSection>{nav("layoutDashboard", "Overview")}{nav("users", "People")}{nav("filter", "Funnels")}{nav("repeat", "Retention")}{nav("flaskConical", "Experiments")}{nav("databaseZap", "Events")}</ListSection>
            <ListSection title="Watching">
              {metrics.map((m) => <ListItem key={m.name} label={m.name} description={m.value} trailing={<span style={{ display: "block", width: 56, "--sparkline-height": "22px" } as CSSProperties}><Sparkline data={[...m.trend]} color={m.color} variant="area" /></span>} />)}
            </ListSection>
          </List>
        </SideNav>
      }
    >
      <div className={css.grid} style={{ minHeight: "100%", gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gridTemplateRows: "auto auto auto 1fr" }}>
        <div className="row" style={{ gridColumn: "1 / -1" }}><TextPair size="title" title={page} description="Web, iOS and Android" className="grow" />
          <DateRangePicker size="sm" aria-label="Period" value={period} onChange={setPeriod} presets={dateRangePresets} />
          <Button size="sm" icon="refresh" aria-label="Refresh" onClick={reload} />
          <Dropdown size="sm" label="Export" icon="download" align="right"><ListItem icon="table" label="CSV" onClick={() => toast("CSV on its way")} /><ListItem icon="image" label="PNG" onClick={() => toast("PNG on its way")} /></Dropdown></div>
        <Card style={{ gridColumn: "span 5" }}>{loading ? <Skeleton shape="rect" height={226} /> : <LineChart title="Weekly active users" trailing={<Badge variant="flat" color="success" icon="trendingUp">8.4%</Badge>} data={chartUsers} index="week" series={chartPlatforms} formatter={compact} height={180} annotations={[{ x: "W4", label: "Version 3", color: "primary" }]} />}</Card>
        <Card style={{ gridColumn: "span 4" }}>{loading ? <Skeleton shape="rect" height={226} /> : <FunnelChart title="From visit to first brew" steps={funnelSignup} formatter={compact} height={208} />}</Card>
        <Card style={{ gridColumn: "span 3" }} title="Health" titleSize="md" trailing={<Badge dot color="success">Good</Badge>}>
          <div className="stack" style={{ alignItems: "center" }}>
            <Gauge size="lg" value={86} unit="/ 100" ticks thresholds={[{ at: 0, color: "danger" }, { at: 60, color: "warning" }, { at: 80, color: "success" }]} label="Health score" />
            <Text size="sm" tone="muted" style={{ textAlign: "center" }}>Up 4 since last month</Text>
          </div>
        </Card>
        <Card style={{ gridColumn: "span 7" }}>
          <HeatmapTable className={css.shortCells} title="Retention" rows={retention.slice(0, 7).map((r) => ({ ...r, values: r.values.slice(0, 8) }))} columns={(i) => `M${i + 1}`} rowHeader="Joined" sizeHeader="People" valueAs={as === "percent" ? "percentOfSize" : "value"} formatter={as === "percent" ? undefined : compact} highlight={{ rows: ["Jun"] }} trailing={<Segmented size="xs" aria-label="Show" value={as} onChange={setAs} items={[{ value: "percent", icon: "percent", title: "Share" }, { value: "people", icon: "users", title: "People" }]} />} />
        </Card>
        <Card style={{ gridColumn: "span 5" }}><ScatterChart title="Seats and support tickets" series={scatterAccounts} xLabel="Seats" yLabel="Tickets a month" sizeLabel="Projects" showTrend height={174} annotations={[{ y: 40, y2: Infinity, label: "Needs a call", color: "warning" }]} /></Card>
        <Card style={{ gridColumn: "span 4" }}><Heatmap title="Releases" data={heatmapCommits} formatter={commits} trailing={<Text as="span" size="sm" tone="muted">489 commits</Text>} /></Card>
        <Card style={{ gridColumn: "span 4" }}><BarChart title="Where people brew" orientation="horizontal" data={[{ place: "Home", cups: 5840 }, { place: "Office", cups: 3120 }, { place: "Café", cups: 1960 }, { place: "Outdoors", cups: 640 }]} index="place" series={[{ key: "cups", label: "Cups", color: "var(--chart-3)" }]} formatter={compact} height={124} /></Card>
        <Card style={{ gridColumn: "span 4" }}><BarChart title="Traffic" data={chartTraffic} index="day" series={chartSources} stacked formatter={compact} height={100} yAxis={false} /></Card>
      </div>
    </AppShell>
  );
}
