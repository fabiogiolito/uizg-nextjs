"use client";

import {
  Badge, Card, DonutChart, Gauge, List, ListItem, Sparkline, StatTile,
} from "@/components";
import { chartDevices, chartDeviceSeries, chartUsers, compact, saasStats } from "@/docs/demos";
import { Example, Grid, States, type Examples } from "./lib";

/** The slugs here form the Charts group; the registry keeps them under Data. */
export const charts: Examples = {
  "stat-tile": () => (
    <>
      <States slug="stat-tile" min={220} more={{ "No trend": { label: "Open invoices", value: "14", delta: 2, invert: true, trend: false }, "Line in primary": { trendVariant: "line", trendColor: "primary" } }} />
      <Example title="A row of figures">
        <Grid min={180}>
          <StatTile label="Orders" value="1,204" delta={8.1} trend={saasStats.revenue} trendVariant="bars" trendPosition="end" />
          <StatTile label="Average order" value="$38.20" delta={1.4} caption="vs. last month" />
          <StatTile label="Refunds" value="1.1%" delta={0.3} deltaSuffix=" pts" invert caption="vs. last month" />
          <StatTile label="New customers" value="312" />
        </Grid>
      </Example>
    </>
  ),
  sparkline: () => (
    <Grid min={200}>
      {(["line", "area", "bars"] as const).map((variant) => <Example key={variant} title={variant[0].toUpperCase() + variant.slice(1)}><Sparkline data={saasStats.revenue} variant={variant} color="primary" /></Example>)}
      {(["default", "success", "warning", "danger"] as const).map((color, i) => <Example key={color} title={`${color[0].toUpperCase()}${color.slice(1)}`}><Sparkline data={i % 2 ? saasStats.revenue : saasStats.churn} variant="area" color={color} /></Example>)}
      <Example title="In a list">
        <List bordered>
          {(["web", "ios", "android"] as const).map((k) => <ListItem key={k} label={{ web: "Web", ios: "iOS", android: "Android" }[k]} trailing={<span style={{ display: "block", width: 72 }}><Sparkline data={chartUsers.map((d) => d[k])} color="success" /></span>} />)}
        </List>
      </Example>
    </Grid>
  ),
  gauge: () => (
    <>
      <States slug="gauge" min={180} more={{ Danger: { value: 96, thresholds: true, label: "Disk" }, Success: { value: 88, color: "success", size: "lg", label: "Uptime target" } }} />
      <Grid><Example title="Own range and format"><Card title="Boiler" titleSize="md" trailing={<Badge color="success" dot>Steady</Badge>}><div className="row" style={{ justifyContent: "center" }}><Gauge value={94} min={60} max={110} unit="°C" ticks={20} color="warning" label="Boiler temperature" /></div></Card></Example></Grid>
    </>
  ),
  "bar-chart": () => <States slug="bar-chart" card min={420} more={{ "Event and marker": { annotations: "event" } }} />,
  "line-chart": () => <States slug="line-chart" card min={420} more={{ "Bare axes": { xAxis: "ends", yAxis: false, grid: false, trailing: "actions" } }} />,
  "area-chart": () => <States slug="area-chart" card min={420} more={{ "Not stacked, straight": { stacked: false, curved: false } }} />,
  "donut-chart": () => (
    <>
      <States slug="donut-chart" card scroll min={380} />
      <Grid min={380}><Example title="Own colors"><Card><DonutChart title="Tickets" data={chartDevices} index="period" series={chartDeviceSeries.map((s, i) => ({ ...s, label: ["Solved", "Waiting", "Overdue"][i], color: ["var(--color-success)", "var(--color-warning)", "var(--color-danger)"][i] }))} centerValue="53%" centerLabel="Solved" height={200} formatter={compact} /></Card></Example></Grid>
    </>
  ),
  "funnel-chart": () => <States slug="funnel-chart" card min={420} more={{ "A color per step": { stepColors: true }, "Bars only": { showValues: false, showConversion: false, color: "--chart-6" } }} />,
  "scatter-chart": () => <States slug="scatter-chart" card min={420} />,
  heatmap: () => <States slug="heatmap" card min={420} more={{ "Two shades": { steps: 2, color: "--chart-3", trailing: "none", title: "Active days" } }} />,
  "heatmap-table": () => <States slug="heatmap-table" card min={2000} />,
};
