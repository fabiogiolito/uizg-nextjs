import type { CSSProperties, ReactNode } from "react";
import { BoardDemo, CommandPaletteDemo, ComposerDemo, DrawerDemo, ModalDemo, PaginationDemo, SplitDemo, TableDemo } from "./demos";
import { MemberListDemo, NotificationCenterDemo, demoActivity } from "./demos";
import { ActivityFeed } from "@/components";
import {
  Message, Attachment, Autocomplete, Avatar, AvatarGroup, DateAvatar, Badge, Banner, Blockquote, Button, ButtonGroup, Card, Checkbox, Choice,
  Citations, Cite, CodeBlock, Collapsible, CollapsibleGroup, ColorPicker, ContextMenu, CopyButton, DataList, Divider,
  Dropdown, DropZone, Frame, HoverCard, Icon, Input, Field, List, ListDivider, ListItem, ListSection, ListText, Questionnaire, Radio,
  ActionBar, BottomBar, type Action, Segmented, Select, Shimmer, Slider, Spinner, Steps, SubMenu, Swatch, Switch, Tabs, TaskList, Text, TextPair, toast,
  Textarea, ToggleButton, Token, TokenInput, Toolbar, ToolbarGroup, Tooltip, SideNav, type Option,
  EmptyState, Kbd, Popover, Progress, CircularProgress, type ProgressThreshold, StatusBar, StatusBarItem, TitleBar, Tree, type TreeNode,
  Breadcrumbs, Calendar, DatePicker, DateRangePicker, dateRangePresets, NumberInput, QuantityStepper, Skeleton, todayIn, type Crumb,
} from "@/components";
import { AttachmentListDemo, DocumentTabsDemo, InspectorDemo, PanesDemo, ProductCardDemo, productCardCode, SortableListDemo, ToastDemo } from "./demos";
import { MenuBar, type MenuBarMenu } from "@/components";
import { Navbar, NavbarLink } from "@/components";
import { iconNames, type IconName } from "@/components/icons";
import type { Control, DocEntry, Props } from "./types";
import { jsx, q } from "./code";
import { AppShellDemo, ChatDemo, FilterBarDemo, saasStats } from "./demos";
import { DateFieldDemo, DateRangeFieldDemo, InfiniteScrollDemo, MailComposeDemo, mentionPeople, PhoneInputDemo, WithReactions } from "./demos";
import { Reactions, RelativeTime } from "@/components";
import { Gauge, PlanCard, PlanCards, Sparkline, StatTile } from "@/components";
import { AvatarInput, EmojiInput, CompareSlider, EmojiPicker, Feedback, Tilt, ImageViewer, type ImageViewerImage } from "@/components";
import { Carousel } from "@/components";
import { Marquee } from "@/components";
import { DropdownFocusDemo, ModalApproveDemo, ModalSavingDemo, MoveUpDemo } from "./demos";
import { ConfirmDialogDemo, EventCalendarDemo, ImageCropperDemo, MarqueeColumnsDemo, parseAspect, TimelineDemo, TourDemo, TourStill } from "./demos";

// Messages by weekday and two-hour block, busiest mid-morning on weekdays.
const heatmapDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const heatmapHourLabels = Array.from({ length: 12 }, (_, c) => `${c * 2}:00`);
const heatmapHours = heatmapDays.map((_, r) => heatmapHourLabels.map((_, c) => Math.max(0, Math.round((r > 4 ? 4 : 12) * Math.sin(((c - 3) / 9) * Math.PI)) + ((r * 7 + c * 3) % 4))));
// HeatmapTable's datasets, each with the rows and column its highlight control picks and its props as code.
const heatmapTables: Record<string, { props: HeatmapTableProps; rows: [string, string]; column: string; code: Record<string, string> }> = {
  activity: {
    props: { columns: heatmapHourLabels, rows: heatmapDays.map((label, r) => ({ label, values: heatmapHours[r] })) },
    rows: ["Tue", "Sat"], column: "12:00",
    code: { columns: '{["8:00", "10:00", "12:00"]}', rows: '{[{ label: "Mon", values: [4, 11, 12] }, { label: "Tue", values: [7, 10, 11] }]}' },
  },
  sales: {
    props: { rowHeader: "Region", columns: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], rows: regionSales, formatter: usdCompact },
    rows: ["Europe", "Asia Pacific"], column: "Nov",
    code: { rowHeader: q("Region"), columns: '{["Jan", "Feb", "Mar"]}', rows: '{[{ label: "North America", values: [412000, 398000, 441000] }, { label: "Europe", values: [338000, 321000, 356000] }]}', formatter: "{usdCompact}" },
  },
  retention: {
    props: { rowHeader: "Joined", sizeHeader: "People", columns: (i) => `M${i + 1}`, rows: retention, valueAs: "percentOfSize" },
    rows: ["Jan", "Jun"], column: "M3",
    code: { rowHeader: q("Joined"), sizeHeader: q("People"), columns: "{(i) => `M${i + 1}`}", rows: '{[{ label: "Jan", size: 1240, values: [670, 558, 471] }, { label: "Feb", size: 1310, values: [681, 563] }]}', valueAs: q("percentOfSize") },
  },
};
const heatmapTable = (p: Props) => heatmapTables[str(p.data)] ?? heatmapTables.activity;
const carouselSlides = [
  { title: "Mountains", description: "Above the tree line by noon.", hue: 210 },
  { title: "Coast", description: "Cliffs, coves and cold water.", hue: 180 },
  { title: "Desert", description: "Dunes that move overnight.", hue: 35 },
  { title: "Forest", description: "Moss, ferns and old trees.", hue: 140 },
  { title: "Lakes", description: "Still mornings, paddle by eight.", hue: 250 },
  { title: "Canyons", description: "Red walls and narrow light.", hue: 15 },
];
const carouselLogos = [["hexagon", "Hexa"], ["triangle", "Delta"], ["circle", "Orbit"], ["square", "Blocks"], ["star", "Nova"], ["diamond", "Prism"], ["cloud", "Nimbus"]] as const;
import { AreaChart, BarChart, DonutChart, FunnelChart, Heatmap, HeatmapTable, LineChart, ScatterChart, type ChartAnnotation, type ChartDatum, type HeatmapTableProps } from "@/components";
import { chartDevices, chartDeviceSeries, chartPlans, chartPlatforms, chartProducts, chartProductSeries, chartRequests, chartRequestSeries, chartRevenue, chartSources, chartTeam, chartTeamSeries, chartTraffic, chartUsers, commits, compact, funnelSignup, heatmapCommits, regionSales, retention, scatterAccounts, usdCompact, usdFull } from "./demos";
import { AudioPlayer, VideoPlayer, Waveform } from "@/components";

// Media samples, generated for these docs and served from public/media so the demos work offline.
const SAMPLE_AUDIO = "/media/sample-audio.mp3";
const SAMPLE_VIDEO = "/media/sample-video.mp4";
const SAMPLE_PEAKS = [0.02, 0.83, 0.38, 0.73, 0.63, 0.46, 0.19, 0.1, 0.04, 0.02, 0.01, 0.02, 0.77, 0.35, 0.16, 0.07, 0.74, 0.44, 0.2, 0.09, 0.4, 0.18, 0.08, 0.72, 0.95, 0.44, 0.2, 1, 0.45, 0.2, 0.97, 0.43, 0.53, 0.24, 0.5, 0.23, 1, 0.45, 0.74, 0.34, 0.16, 0.4, 0.18, 0.9, 0.41, 0.18, 0.08, 0.04];
import { OneTimeCodeInput, PasswordInput, Rating, TimePicker } from "@/components";
import { Markdown } from "@/components";

// Markdown samples: a reply with a bit of everything, code, a table, and a reply cut off mid-stream.
const markdownReply = `## Fixing a sour pour-over

Sour usually means **under-extraction**: the water left too much behind. Change *one thing at a time*.

1. Grind finer
   - Two clicks on most hand grinders
   - Rinse the \`V60\` filter first
2. Brew hotter, around 94 °C

- [x] Weigh the coffee
- [ ] Time the pour

> Bitter is the opposite problem: go coarser.

More in the [brewing guide](https://example.com/brewing).`;
const markdownCode = `Install the package, then add a \`Button\`:

\`\`\`bash
npm install ../uizg-nextjs
\`\`\`

\`\`\`tsx
import { Button } from "uizg";

export function Save() {
  return <Button variant="fill" color="primary">Save</Button>;
}
\`\`\``;
const markdownTable = `Three brewers, same coffee:

| Brewer | Ratio | Time |
|:--|:-:|--:|
| **V60** | \`1:16\` | 3:00 |
| Kalita Wave | \`1:16\` | 3:30 |
| Chemex | \`1:15\` | 4:30 |

---

Start with the V60 if you like a *lighter* cup.`;
const markdownStreaming = `Here is a timer for the pour:

\`\`\`ts
const stages = [45, 90, 135];

for (const at of stages) {
  setTimeout(() => pour("60g"`;

// Moments around when the page loaded, for RelativeTime.
const fromNow = (minutes: number) => Date.now() + minutes * 60000;
const relativeTimes: Record<string, number> = { Now: fromNow(0), Minutes: fromNow(-3), Yesterday: fromNow(-24 * 60), "Months ago": fromNow(-62 * 24 * 60), "Last year": fromNow(-365 * 24 * 60), Future: fromNow(120) };

const VARIANTS = ["default", "fill", "outline", "flat", "ghost"];
const COLORS = ["default", "primary", "success", "warning", "danger"];
const SIZES = ["sm", "md", "lg"];
const marqueeColumnsCode = (p: Props) => {
  const down = p.direction === "down" || p.direction === "right";
  const column = (name: string, reverse: boolean) => jsx("Marquee", { orientation: q("vertical"), direction: reverse ? q("down") : undefined, speed: num(p.speed, 50) !== 50 ? `{${num(p.speed, 50)}}` : undefined, gap: q("var(--space-4)"), fade: bool(p.fade), paused: "{paused}", "aria-label": q(name) }, [`{${name.toLowerCase()}.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} />)}`], 1);
  return `const [paused, setPaused] = useState(${bool(p.paused)});

<ToggleButton icon="pause" pressed={paused} onPressedChange={setPaused}>Pause motion</ToggleButton>
<div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--space-4)", height: 480 }}>
${column("Landscapes", down)}
${column("Animals", !down)}
${column("Food", down)}
</div>`;
};
/** Controls that also come in xs: sm's height with smaller text. */
const CONTROL_SIZES = ["xs", "sm", "md", "lg"];
const ICONS = iconNames as string[];
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const bool = (v: unknown) => !!v;
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const progressThresholds = (v: unknown): ProgressThreshold[] | undefined =>
  v === "70" ? [{ at: 70, color: "warning" }] : v === "70, 90" ? [{ at: 70, color: "warning" }, { at: 90, color: "danger" }] : undefined;
const opt = <T,>(v: unknown, d: T) => (v === "" || v === undefined ? d : (v as T));

/** Appended to the Table's code sample: sorting in the URL, with the database doing the work. */
const sortExample = `

// Sorting in the URL. app/orders/page.tsx, on the server:
const columns = ["date", "customer", "total"]; // never sort by a name straight from the URL

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { sort, dir } = await searchParams;
  const key = columns.find((c) => c === sort) ?? "date";
  const direction = dir === "desc" ? "desc" : "asc";
  const rows = await getOrders({ orderBy: key, direction });
  return <OrdersTable rows={rows} sort={{ key, dir: direction }} />;
}

// OrdersTable.tsx
"use client";
export function OrdersTable({ rows, sort }: { rows: Order[]; sort: TableSort }) {
  return (
    <Table
      columns={orderColumns}
      rows={rows}
      rowKey={(row) => row.id}
      sort={sort}
      sortHref={(key, dir) => \`?sort=\${key}&dir=\${dir}\`}
    />
  );
}`;


const people: Option[] = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Margaret Hamilton"].map((n) => ({ value: n.toLowerCase().replace(" ", "-"), label: n, icon: "user" }));
const menu = (
  <>
    <ListItem icon="copy" label="Duplicate" trailing={<Kbd keys={["⌘", "D"]} />} />
    <ListItem icon="edit" label="Rename" />
    <ListDivider />
    <ListItem icon="trash" label="Delete" danger />
  </>
);
const files: TreeNode[] = [
  { id: "src", label: "src", icon: "folder", children: [
    { id: "components", label: "components", icon: "folder", children: [
      { id: "button", label: "Button.tsx", icon: "fileCode" },
      { id: "tree", label: "Tree.tsx", icon: "fileCode" },
    ] },
    { id: "styles", label: "styles", icon: "folder", children: [{ id: "css", label: "components.css", icon: "fileType" }] },
    { id: "index", label: "index.ts", icon: "fileCode" },
  ] },
  { id: "public", label: "public", icon: "folder", children: [{ id: "tokens", label: "tokens.css", icon: "fileType" }] },
  { id: "readme", label: "README.md", icon: "fileText", trailing: "M" },
];
const lorem = "Good design is mostly invisible. You only notice it when it is missing.";
const crumbs: Crumb[] = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Projects", onClick: () => {} },
  { label: "uizg", onClick: () => {} },
  { label: "Components", onClick: () => {} },
  { label: "Navigation", onClick: () => {} },
  { label: "Breadcrumbs" },
];
const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
const closed = (d: Date) => weekend(d) && (d.getDay() === 0 ? "Closed on Sundays" : "Saturdays are for deliveries");
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const LOCALES = ["", "en-US", "en-GB", "de-DE", "pt-BR", "ja-JP", "ar-EG"];
const weekStart = (v: unknown) => (v === "" || v === undefined ? undefined : Number(v));


const say = (title: string) => () => toast({ title });
const appMenus: MenuBarMenu[] = [
  { label: "File", children: <>
    <ListItem label="New file" trailing={<Kbd keys={["⌘", "N"]} />} onClick={say("New file")} />
    <ListItem label="Open…" trailing={<Kbd keys={["⌘", "O"]} />} onClick={say("Open")} />
    <SubMenu label="Open recent"><ListItem label="Quarterly report" onClick={say("Quarterly report")} /><ListItem label="Roadmap" onClick={say("Roadmap")} /></SubMenu>
    <ListDivider />
    <ListItem label="Save" trailing={<Kbd keys={["⌘", "S"]} />} onClick={say("Saved")} />
    <ListItem label="Save as…" trailing={<Kbd keys={["⇧", "⌘", "S"]} />} onClick={say("Save as")} />
  </> },
  { label: "Edit", children: <>
    <ListItem label="Undo" trailing={<Kbd keys={["⌘", "Z"]} />} onClick={say("Undo")} />
    <ListItem label="Redo" trailing={<Kbd keys={["⇧", "⌘", "Z"]} />} disabled />
    <ListDivider />
    <ListItem label="Cut" trailing={<Kbd keys={["⌘", "X"]} />} onClick={say("Cut")} />
    <ListItem label="Copy" trailing={<Kbd keys={["⌘", "C"]} />} onClick={say("Copy")} />
    <ListItem label="Paste" trailing={<Kbd keys={["⌘", "V"]} />} onClick={say("Paste")} />
  </> },
  { label: "View", children: <>
    <ListItem label="Toggle sidebar" trailing={<Kbd keys={["⌘", "B"]} />} onClick={say("Sidebar")} />
    <SubMenu label="Appearance"><ListItem label="Light" onClick={say("Light")} /><ListItem label="Dark" onClick={say("Dark")} /><ListItem label="Compact" onClick={say("Compact")} /></SubMenu>
    <ListDivider />
    <ListItem label="Zoom in" trailing={<Kbd keys={["⌘", "+"]} />} onClick={say("Zoom in")} />
    <ListItem label="Zoom out" trailing={<Kbd keys={["⌘", "−"]} />} onClick={say("Zoom out")} />
  </> },
  { label: "Help", children: <><ListItem label="Documentation" onClick={say("Documentation")} /><ListItem label="Keyboard shortcuts" trailing={<Kbd keys={["⌘", "/"]} />} onClick={say("Shortcuts")} /></> },
];

const chartShared = [
  { name: "data", type: "ChartDatum[]", description: "One object per category, holding the index field and a number per series." },
  { name: "index", type: "string", description: "Field that names each category." },
  { name: "series", type: "{ key, label, color? }[]", description: "Colors default to the --chart-1 to --chart-8 palette, in order." },
  { name: "formatter", type: "(value: number) => string", description: "Formats values in the data table, the summary, the legend and on the chart, and in the tooltip and on the axis unless they have their own." },
  { name: "tooltipFormatter", type: "(value: number) => string", default: "formatter", description: "Formats values in the tooltip and its screen reader announcement." },
  { name: "label", type: "string", description: "Accessible name; defaults to a summary of each series." },
  { name: "table", type: "boolean", default: "true", description: "Visually hidden table of every value for screen readers." },
  { name: "height", type: "number | string", default: "var(--chart-height)" },
];
const axisFormatterProp = { name: "axisFormatter", type: "(value: number) => string", default: "formatter", description: "Formats the labels of the value axis, e.g. \"$30K\" next to a tooltip with \"$28,600.00\"." };
const chartWithAxes = [...chartShared, axisFormatterProp];
const chartUsage = ["Fills its container's width; set height or --chart-height for the plot.", "Hover or tab to the plot and use the arrow keys for a tooltip with every series at that point.", "Screen readers get one image with a summary of each series, plus a hidden table of the values."];
const annotationUsage = "annotations draws lines and bands behind the data: { y } for a target, { x } for an event, { x, x2 } or { y, y2 } for a period or range. A label sits outside the plot; with a marker (an Avatar, an Icon) it becomes the marker's tooltip. Screen readers hear each one in the summary, so give markers a label.";
const annotationType = "({ x, x2? } | { y, y2? } & { label?, color?, lineStyle?, fade?, marker? })[]";
const annotationDoc = "Lines, or bands with a second position. x is a category by name or position in data, y a value; Infinity runs a band to the edge. color is semantic or any CSS color, lineStyle \"solid\" or \"dashed\" (the default for y), fade \"start\", \"end\" or \"both\" for bands, marker any content on the line's end.";
// legend off only when switched off, so it keeps its own default otherwise; height comes from the home grid tiles.
const chartNote = (p: Record<string, unknown>) => ({ ...(p.legend === false ? { legend: false } : {}), ...(typeof p.height === "number" ? { height: p.height } : {}) });
// Header shared by every chart: title and muted description; the legend sits at the top right.
const chartHeaderControls = (title: string, description: string): Record<string, Control> => ({
  title: { type: "text", default: title, tsType: "ReactNode", doc: "Heading above the chart; also its accessible name." },
  description: { type: "text", default: description, tsType: "ReactNode", doc: "Muted line under the title." },
  trailing: { type: "select", options: ["none", "figure", "caption", "actions"], default: "none", tsType: "ReactNode", doc: "Any content at the top right, on the title row. Demo: a headline figure, a caption or a menu button." },
});
const chartTrailing = (p: Props) =>
  p.trailing === "figure" ? <div><Text as="div" size="title" numeric>90</Text><Text as="div" size="xs" tone="muted">out of 100</Text></div>
  : p.trailing === "caption" ? <Text as="div" size="xs" tone="muted">bar = 1 hour</Text>
  : p.trailing === "actions" ? <Button size="sm" variant="ghost" icon="ellipsis" aria-label="Chart options" />
  : undefined;
const axisControls: Record<string, Control> = { xAxis: { type: "select", options: ["all", "ends", "none"], default: "all", tsType: "boolean | \"ends\"", doc: "Labels along the bottom; \"ends\" shows only the first and last, false hides them." }, yAxis: { type: "boolean", default: true, doc: "Labels up the side." }, grid: { type: "boolean", default: true, doc: "Gridlines at each value tick." } };
const chartAxes = (p: Props) => ({ xAxis: p.xAxis === "none" ? false : p.xAxis === "ends" ? ("ends" as const) : true, yAxis: p.yAxis !== false, grid: p.grid !== false });
const chartAxesCode = (p: Props) => ({ xAxis: p.xAxis === "none" ? "{false}" : p.xAxis === "ends" ? q("ends") : undefined, yAxis: p.yAxis === false ? "{false}" : undefined, grid: p.grid === false ? "{false}" : undefined });
const chartHeader = (p: Props) => ({ title: str(p.title) || undefined, description: str(p.description) || undefined, trailing: chartTrailing(p) });
const chartHeaderCode = (p: Props) => ({
  title: p.title ? q(str(p.title)) : undefined,
  description: p.description ? q(str(p.description)) : undefined,
  trailing: p.trailing === "figure" ? '{<div><Text as="div" size="title">90</Text><Text as="div" size="xs" tone="muted">out of 100</Text></div>}'
    : p.trailing === "caption" ? '{<Text as="div" size="xs" tone="muted">bar = 1 hour</Text>}'
    : p.trailing === "actions" ? '{<Button size="sm" variant="ghost" icon="ellipsis" aria-label="Chart options" />}' : undefined,
});
// BarChart demo data: revenue by plan or hourly requests, with annotations and the tallest bar for highlight.
const barDemo = (p: Props) => {
  const requests = p.data === "requests", products = p.data === "products";
  const data: ChartDatum[] = requests ? chartRequests : products ? chartProducts : chartRevenue;
  const series = requests ? chartRequestSeries : products ? chartProductSeries : chartPlans;
  const index = requests ? "hour" : products ? "product" : "month";
  const format = requests ? compact : usdCompact;
  const totals = data.map((d) => series.reduce((a, s) => a + Number(d[s.key]), 0));
  const total = totals.reduce((a, b) => a + b, 0);
  const avg = Math.round(total / totals.length);
  const best = totals.indexOf(Math.max(...totals));
  const target = requests ? { y: avg, label: `avg ${format(avg)}` } : { y: products ? 6000 : 110000, label: "Target" };
  const [x, x2] = requests ? ["09:00", "17:00"] : products ? ["Lentil soup", "Fruit salad"] : ["Mar", "Apr"];
  const annotations: ChartAnnotation[] | undefined = p.annotations === "target" ? [target]
    : p.annotations === "event" ? [{ x, x2, label: "Campaign", color: "success" }, { x: x2, label: "Price change", color: "danger", marker: <Icon name="tag" /> }] : undefined;
  const annotationsCode = p.annotations === "target" ? `{[{ y: ${target.y}, label: "${target.label}" }]}`
    : p.annotations === "event" ? `{[\n    { x: "${x}", x2: "${x2}", label: "Campaign", color: "success" },\n    { x: "${x2}", label: "Price change", color: "danger", marker: <Icon name="tag" /> },\n  ]}` : undefined;
  return { requests, products, index, data, series, format, total, annotations, annotationsCode, highlight: { at: String(data[best][index]), label: "Best" } };
};
export const registry: DocEntry[] = [
  /* ---------------- Foundations ---------------- */
  {
    slug: "text", name: "Text", group: "Typography", description: "Body, headings and labels from the type scale, all driven by --font-size-base.",
    usage: ["Use size for hierarchy, tone for emphasis; avoid custom font sizes.", "mono switches to the secondary font for code-like values.", "display and title use --font-heading, --heading-weight and --heading-letter-spacing, so a theme can pair a heading font with the body font."],
    controls: { children: { type: "text", default: "The quick brown fox jumps over the lazy dog" }, size: { type: "select", options: ["display", "title", "lg", "body", "sm", "xs", "label"], default: "body" }, tone: { type: "select", options: ["default", "muted", "subtle"], default: "default" }, weight: { type: "select", options: ["regular", "medium", "bold"], default: "regular" }, mono: { type: "boolean" }, relaxed: { type: "boolean" }, numeric: { type: "boolean" } },
    extraProps: [{"name": "as", "type": "ElementType", "description": "Tag to render; defaults per size (h1 for display, h2 for title, p otherwise)."}, {"name": "...rest", "type": "HTMLAttributes", "description": "id, aria-* and other attributes go to the element."}, {"name": "className", "type": "string"}],
    render: (p) => <Text size={opt(p.size, "body")} tone={opt(p.tone, "default")} weight={opt(p.weight, "regular")} mono={bool(p.mono)} relaxed={bool(p.relaxed)} numeric={bool(p.numeric)}>{str(p.children)}</Text>,
    cssBlocks: ["Text"], related: ["text-pair", "blockquote"],
  },
  {
    slug: "text-pair", name: "TextPair", group: "Typography", description: "A title with a description underneath, closer together than stack spacing.",
    usage: ["Use for any label + explanation: card headers, settings rows, list items, questions.", "Sizes scale both lines together.", "Put an Avatar in leading for a person or workspace: it's sized to the two lines' height so they balance. An icon, or anything shorter, sits on the title's line."],
    controls: { title: { type: "text", default: "Notifications" }, description: { type: "text", default: "Choose what you want to be told about." }, size: { type: "select", options: ["sm", "md", "lg", "title"], default: "md" }, align: { type: "select", options: ["start", "center"], default: "start" } },
    states: [
      { name: "Text only", props: {} },
      { name: "Avatar", props: { title: "Ada Lovelace", description: "Head of Brewing", leading: "avatar" }, description: "An Avatar is sized to both lines." },
      { name: "Icon", props: { title: "Notifications", description: "Choose what you want to be told about.", leading: "icon" }, description: "An icon sits on the title's line." },
    ],
    extraProps: [{ name: "leading", type: "ReactNode", description: "An Avatar or icon before the text. An Avatar is sized to both lines; an icon or anything smaller sits on the title's line." }, {"name": "titleAs", "type": "ElementType", "description": "Tag for the title, e.g. h2 or h3. Defaults to p."}, {"name": "className", "type": "string"}],
    render: (p) => <TextPair title={str(p.title)} description={str(p.description) || undefined} size={opt(p.size, "md")} align={opt(p.align, "start")} leading={p.leading === "avatar" ? <Avatar name={str(p.title) || "?"} /> : p.leading === "icon" ? <Icon name="bell" /> : undefined} />,
    code: (p) => {
      const attrs = [`title="${str(p.title)}"`, str(p.description) && `description="${str(p.description)}"`, p.size !== "md" && `size="${str(p.size)}"`, p.align !== "start" && `align="${str(p.align)}"`, p.leading === "avatar" && `leading={<Avatar name="${str(p.title)}" />}`, p.leading === "icon" && `leading={<Icon name="bell" />}`].filter(Boolean);
      return `<TextPair ${attrs.join(" ")} />`;
    },
    cssBlocks: ["Text pair (title + description, tighter than stack spacing)"], related: ["text"],
  },
  {
    slug: "icon", name: "Icon", group: "Typography", description: "Lucide icons, sized by --icon-size (the surrounding font size times --icon-scale) and colored by currentColor. Any name from lucide.dev works, written in camelCase, or pass an element from any icon library: icon={<HeartIcon />}.",
    controls: { name: { type: "select", options: ICONS, default: "settings" }, label: { type: "text", doc: "Accessible label; omit for decorative icons." } },
    extraProps: [{ name: "IconProvider", type: "{ render: (name) => ReactElement | undefined }", description: "Wrap the app to swap every icon, including the ones inside components, for another library. Return undefined to keep the Lucide one. Select option icons stay Lucide." }, {"name": "name", "type": "IconName | ReactElement", "description": "Any Lucide icon in camelCase, e.g. circlePlus, or an element from another icon library. The picker shows a curated subset."}, {"name": "className", "type": "string", "description": "The icon inherits currentColor and --icon-size; size it with a class if needed."}],
    render: (p) => <div className="row">{ICONS.map((n) => <Tooltip key={n} content={n}><span style={{ padding: 6, color: n === p.name ? "var(--color-primary)" : undefined }}><Icon name={n as never} /></span></Tooltip>)}</div>,
    code: (p) => `<Icon name="${str(p.name)}"${p.label ? ` label="${str(p.label)}"` : ""} />`,
    cssBlocks: ["Icon"],
  },
  {
    slug: "blockquote", name: "Blockquote", group: "Typography", description: "Quoted text with a left rule and an optional attribution.",
    controls: { children: { type: "text", default: lorem }, cite: { type: "text", default: "Dieter Rams" }, href: { type: "text" }, size: { type: "select", options: SIZES, default: "md" } },
    extraProps: [{"name": "children", "type": "ReactNode", "description": "The quoted text."}],
    render: (p) => <Blockquote cite={str(p.cite) || undefined} href={str(p.href) || undefined} size={opt(p.size, "md")}>{str(p.children)}</Blockquote>,
    cssBlocks: ["Blockquote"],
  },
  {
    slug: "bottom-bar", name: "BottomBar", group: "Layout", description: "A bar that stays at the bottom of a phone screen with a summary and the page's main action.",
    usage: ["Make it the last child of the page's scrolling wrapper. It is sticky, so it takes its own space and never covers the end of the page.", "By default it only shows up to 640px wide, for pages that have room for a side column on larger screens; show=\"always\" keeps it at any width.", "On phones with a home indicator the bar grows to clear it. This needs export const viewport = { viewportFit: \"cover\" } in the app's layout; without it the browser keeps the whole page clear instead.", "Bottom toasts sit above the bar, and a field that gets focus scrolls clear of it. It publishes its height as --bottom-bar-height on <html>; turn offsetToasts off when the bar isn't at the bottom of the window, as in this preview.", "Without children the actions fill the width."],
    controls: { children: { type: "boolean", default: true, tsType: "ReactNode", doc: "Summary at the start, e.g. a TextPair." }, actions: { type: "boolean", default: true, tsType: "ReactNode", doc: "Buttons at the end." }, show: { type: "select", options: ["narrow", "always"], default: "narrow", doc: "narrow hides it above 640px. The preview always shows it." }, offsetToasts: { type: "boolean", default: true, doc: "Keep bottom toasts above the bar. Always off in the preview." } },
    states: [{ name: "Cart", props: {} }, { name: "Only actions", props: { children: false }, description: "The buttons share the width." }],
    extraProps: [{ name: "aria-label", type: "string", description: "Names the bar and makes it a region landmark." }, { name: "className", type: "string" }],
    render: (p) => (
      <div style={{ width: "100%", maxWidth: 390, marginInline: "auto", border: "var(--border-width) solid var(--color-border)" }}>
        <BottomBar aria-label="Order" show="always" offsetToasts={false} actions={bool(p.actions) ? <>{!bool(p.children) && <Button size="lg">Keep shopping</Button>}<Button size="lg" variant="fill" color="primary">Checkout</Button></> : undefined}>
          {bool(p.children) && <TextPair title="€24.50" description="3 items" />}
        </BottomBar>
      </div>
    ),
    code: (p) => {
      const checkout = '<Button size="lg" variant="fill" color="primary">Checkout</Button>';
      const attrs = ['  aria-label="Order"', p.show === "always" && '  show="always"', !p.offsetToasts && "  offsetToasts={false}", p.actions && (p.children ? `  actions={${checkout}}` : `  actions={\n    <>\n      <Button size="lg">Keep shopping</Button>\n      ${checkout}\n    </>\n  }`)].filter(Boolean).join("\n");
      return p.children ? `<BottomBar\n${attrs}\n>\n  <TextPair title="€24.50" description="3 items" />\n</BottomBar>` : `<BottomBar\n${attrs}\n/>`;
    },
    cssBlocks: ["Bottom bar"], related: ["navbar", "action-bar", "toast"],
  },
  {
    slug: "navbar", name: "Navbar", group: "Layout", description: "Top navigation bar: brand, page links and actions in one row.",
    usage: ["Mark the page being shown with current; it gets aria-current.", "Pass your router's link component with as, e.g. as={Link} for Next.", "Links scroll sideways when there isn't room; a ghost button at the end lines up with the page edge."],
    controls: { brand: { type: "text", default: "Acme" }, actions: { type: "boolean", default: true }, sticky: { type: "boolean", doc: "Sticks to the top with a bottom border." } },
    extraProps: [{ name: "children", type: "ReactNode", description: "NavbarLinks: { href, current?, as?, children }." }, { name: "aria-label", type: "string", description: "Defaults to Main, or the LocaleProvider's word for it." }],
    render: (p) => (
      <Navbar brand={str(p.brand) || undefined} sticky={bool(p.sticky)} actions={bool(p.actions) ? <><Button variant="ghost" icon="search" aria-label="Search" /><Button variant="fill" color="primary">Sign up</Button></> : undefined}>
        <NavbarLink href="#" current>Product</NavbarLink>
        <NavbarLink href="#">Pricing</NavbarLink>
        <NavbarLink href="#">Docs</NavbarLink>
      </Navbar>
    ),
    code: (p) => `<Navbar${p.brand ? ` brand="${str(p.brand)}"` : ""}${p.sticky ? " sticky" : ""}${p.actions ? '\n  actions={<Button variant="fill" color="primary">Sign up</Button>}' : ""}>\n  <NavbarLink href="/" current>Product</NavbarLink>\n  <NavbarLink href="/pricing">Pricing</NavbarLink>\n  <NavbarLink href="/docs">Docs</NavbarLink>\n</Navbar>`,
    cssBlocks: ["Navbar"], related: ["side-nav", "app-shell"],
  },
  {
    slug: "side-nav", name: "SideNav", group: "Layout", description: "App navigation column: sticky header and footer, a scrolling middle, collapsible and resizable.",
    usage: ["Give it a container with a height; it fills it.", "Put brand, search and primary actions in header; account and secondary actions in footer.", "The body is usually a List; nested ListItems get a guide line."],
    controls: { collapsible: { type: "boolean", default: true }, expandOnHover: { type: "boolean", doc: "When collapsed, hovering the rail peeks the full nav over the page." }, resizable: { type: "boolean", default: true }, border: { type: "boolean", default: true }, footer: { type: "boolean", default: true }, callout: { type: "boolean", default: true, doc: "A usage meter above the footer." } },
    extraProps: [{ name: "header / footer / children", type: "ReactNode", description: "Sticky top, sticky bottom, scrolling middle." }, { name: "callout", type: "ReactNode", description: "Stays above the footer while the middle scrolls. Hidden while collapsed." }, { name: "collapsed / defaultCollapsed / onCollapsedChange", type: "boolean / (collapsed) => void" }, { name: "width / defaultWidth / minWidth / maxWidth / onWidthChange", type: "number / (width) => void", description: "Pixels. Double-click the edge to reset." }],
    render: (p) => (
      <div style={{ height: 520, display: "flex" }}>
        <SideNav
          collapsible={bool(p.collapsible)}
          expandOnHover={bool(p.expandOnHover)}
          resizable={bool(p.resizable)}
          border={bool(p.border)}
          callout={bool(p.callout) ? <Card sizeY="sm"><div className="stack stack--tight"><div className="row" style={{ justifyContent: "space-between" }}><Text size="sm">2/5 drafts</Text><Badge color="success">Free plan</Badge></div><Progress value={40} color="success" size="sm" label="Drafts used" /></div></Card> : undefined}
          header={<><Text size="title">Email</Text><Input icon="search" placeholder="Find message" aria-label="Search" /><Dropdown trigger={(t) => <Button {...t} block leading={<Avatar name="Fullstack Engineer" size="xs" shape="square" />} trailingIcon="chevronsUpDown">Fullstack Engineer</Button>}><ListItem label="Fullstack Engineer" selected /><ListItem label="Product Designer" /></Dropdown><Button variant="ghost" block icon="edit">Compose</Button></>}
          footer={bool(p.footer) ? (
            <div className="row">
              <Dropdown side="top" className="grow" trigger={(t) => <Button {...t} variant="ghost" block leading={<Avatar name="Corina McCoy" size="xs" />}>Corina McCoy Hernández de la Fuente</Button>}>
                <ListSection title="Logged in as"><ListText>corina@bytelogic.inc</ListText></ListSection>
                <ListSection><ListItem icon="settings" label="Settings" /><ListItem icon="book" label="Docs" /></ListSection>
                <ListSection><ListItem icon="logOut" label="Log out" danger /></ListSection>
              </Dropdown>
              <Button variant="ghost" icon="bell" aria-label="Notifications" />
              <Button variant="ghost" icon="settings" aria-label="Settings" />
            </div>
          ) : undefined}
        >
          <List size="md">
            <ListItem icon="inbox" label="Inbox" href="#inbox" selected />
            <ListItem icon="tag" label="Tags" collapsible defaultExpanded={false}>
              <ListItem label="Social" href="#social" />
              <ListItem label="Promotions" href="#promotions" />
              <ListItem label="Newsletters" href="#newsletters" />
            </ListItem>
            <ListItem icon="send" label="Outbox" href="#outbox" />
            <ListItem icon="alertTriangle" label="Spam" href="#spam" />
            <ListSection title="Labels" collapsible trailing={<Button size="xs" variant="ghost" icon="plus" aria-label="New label" />}>
              <ListItem icon="folder" label="Clients" href="#clients" />
              <ListItem icon="folder" label="Hiring" href="#hiring" />
            </ListSection>
            <ListSection title="Shared" collapsible>
              <ListItem icon="users" label="Team inbox" href="#team" />
              <ListItem icon="archive" label="Archive" href="#archive" />
            </ListSection>
          </List>
        </SideNav>
      </div>
    ),
    code: (p) => `<SideNav${p.collapsible ? " collapsible" : ""}${p.expandOnHover ? " expandOnHover" : ""}${p.resizable ? " resizable" : ""}${p.border ? "" : " border={false}"}\n  header={<><Text size="title">Email</Text><Input icon="search" placeholder="Find message" /><Button variant="ghost" block icon="edit">Compose</Button></>}\n${p.callout ? '  callout={<Card sizeY="sm">…<Progress value={40} color="success" size="sm" /></Card>}\n' : ""}${p.footer ? '  footer={<Dropdown side="top" trigger={(t) => <Button {...t} variant="ghost" block leading={<Avatar name="Corina McCoy" size="xs" />}>Corina McCoy</Button>}>…</Dropdown>}\n' : ""}>\n  <List size="md">\n    <ListItem icon="inbox" label="Inbox" href="/inbox" selected />\n    <ListItem icon="tag" label="Tags" collapsible defaultExpanded={false}>\n      <ListItem label="Social" href="/tags/social" />\n      <ListItem label="Promotions" href="/tags/promotions" />\n    </ListItem>\n    <ListItem icon="send" label="Outbox" href="/outbox" />\n    <ListSection title="Labels" collapsible trailing={<Button size="xs" variant="ghost" icon="plus" aria-label="New label" />}>\n      <ListItem label="Clients" href="/labels/clients" />\n    </ListSection>\n  </List>\n</SideNav>`,
    cssBlocks: ["Side nav"], related: ["list"], previewOn: "surface", previewFlush: true,
  },
  {
    slug: "split", name: "Split", group: "Layout", description: "Primary content with an optional second pane: drag to resize, clamped widths, animated open and close, remembered size.",
    usage: ["Put the page content in children and the detail view in pane; pass null to close it.", "The primary side resizes while the pane fades in, so content can be swapped freely.", "Give it a storageKey to remember the dragged size per screen."],
    controls: { remember: { type: "boolean", default: true, doc: "Persist the size under a storageKey." } },
    extraProps: [{ name: "pane", type: "ReactNode | null", description: "The second pane; null closes it with an animation." }, { name: "defaultSize", type: "number", default: "40", description: "Pane width in percent before any drag." }, { name: "minWidth / maxWidth / minPrimary", type: "number", default: "280 / 720 / 320", description: "Pixel limits for the pane and the primary side. Double-clicking the divider splits the width evenly, within these limits." }, { name: "storageKey", type: "string", description: "localStorage key for the dragged size." }, { name: "onClose", type: "() => void", description: "Called on Escape while the pane is open." }],
    render: (p) => <div className="split-demo"><SplitDemo p={p} /></div>,
    code: (p) => `<Split${p.remember ? ' storageKey="candidates"' : ""} pane={selected ? <CandidateDetail id={selected} onClose={() => setSelected(null)} /> : null}>\n  <CandidateList onPick={setSelected} />\n</Split>`,
    cssBlocks: ["Split"], related: ["side-nav", "board"], previewOn: "surface", previewFlush: true,
  },
  {
    slug: "board", name: "Board", group: "Layout", description: "Columns of draggable items with fixed headers, scrolling bodies, hover actions and collapsible rails.",
    usage: ["Give the Board a height; columns fill it and their bodies scroll.", "Items drag between columns; handle onMove and update your data.", "Collapsed columns still accept drops, so use them for Archive or Done.", "For a detail view, wrap the Board in a Split and pass the selected item's column to focus; the other columns vanish while the pane opens."],
    controls: { draggable: { type: "boolean", default: true, doc: "Items can be dragged between columns." }, collapsible: { type: "boolean", default: true, doc: "Show the collapse toggle on the first three columns." }, header: { type: "boolean", doc: "Extra header content (a filter) on the first column." } },
    extraProps: [{ name: "Board", type: "{ onMove(itemId, from, to), draggable?, focus?, focusWidth?, children }", description: "draggable defaults to true; items can override it. focus shows one column and animates the rest away; focusWidth caps that column's width." }, { name: "BoardColumn", type: "{ id, title, icon?, count?, actions?, header?, collapsible?, collapsed?, defaultCollapsed?, onCollapsedChange?, children }", description: "actions show at the top right on hover. children are BoardItems, bare or grouped in ListSections; the body spaces them." }, { name: "BoardItem", type: "{ id, leading?, label, description?, trailing?, note?, accent?, selected?, onClick?, draggable? }", description: "A row; onClick opens it, note is an italic line below, accent a bar on the left." }],
    render: (p) => <div className="board-demo"><BoardDemo p={p} /></div>,
    code: (p) => `<Split pane={selected ? <CandidateDetails id={selected} onClose={close} /> : null} onClose={close}>\n{selected && <Button variant="ghost" icon="arrowLeft" onClick={close}>All columns</Button>}\n<Board onMove={(id, from, to) => moveCandidate(id, from, to)}${p.draggable ? "" : " draggable={false}"} focus={selected ? columnOf(selected) : null}>\n  <BoardColumn id="inbox" icon="inbox" title="Inbox" count={inbox.length}${p.collapsible ? " collapsible" : ""} actions={<Dropdown size="sm" variant="ghost" icon="more" hideChevron>…</Dropdown>}${p.header ? ' header={<Input size="sm" icon="search" placeholder="Filter" />}' : ""}>\n    <List>\n      {inbox.map((c) => (\n        <BoardItem key={c.id} id={c.id} leading={<Avatar name={c.name} size="lg" shape="square" badge={<img src={c.logo} alt="" />} />} label={c.name} description={c.role} trailing={c.age} note={c.note} accent={c.unread} selected={selected === c.id} onClick={() => setSelected(c.id)} />\n      ))}\n    </List>\n  </BoardColumn>\n  <BoardColumn id="interviewing" icon="calendar" title="Interviewing" count={interviewing.length}>\n    <List>\n      <ListSection title="July 15" trailing="Tue">…</ListSection>\n    </List>\n  </BoardColumn>\n  <BoardColumn id="archived" icon="archive" title="Archived" count={archived.length} collapsible defaultCollapsed>…</BoardColumn>\n</Board>\n</Split>`,
    cssBlocks: ["Board"], related: ["card", "list", "avatar"], previewOn: "surface",
  },
  {
    slug: "title-bar", name: "TitleBar", group: "Layout", description: "The top strip of a frameless desktop window: a drag region with a centered title, room for traffic lights and optional window controls.",
    usage: ["For Electron or Tauri windows with a hidden native title bar (titleBarStyle: \"hidden\" or frame: false).", "The bar drags the window; buttons, inputs and links inside stay clickable.", "trafficLights reserves space for the macOS buttons, and trafficLights=\"show\" draws them for mockups; windowControls draws minimize, maximize and close for Windows and Linux."],
    controls: { title: { type: "text", default: "Quarterly report" }, trafficLights: { type: "select", options: ["off", "space", "show"], default: "show", doc: "true leaves room for the real macOS buttons; \"show\" draws them." }, windowControls: { type: "boolean", doc: "{ onMinimize?, onMaximize?, onClose? }: each handler shows its button at the end. Wire them to your window API over IPC." }, actions: { type: "boolean", default: true, doc: "Leading and trailing buttons." } },
    extraProps: [{ name: "leading / trailing", type: "ReactNode", description: "Start and end content: sidebar toggle, navigation, search, share." }],
    render: (p) => <div style={{ width: "100%" }}><TitleBar title={str(p.title)} trafficLights={p.trafficLights === "show" ? "show" : p.trafficLights === "space"} windowControls={bool(p.windowControls) ? { onMinimize: () => {}, onMaximize: () => {}, onClose: () => {} } : undefined} leading={bool(p.actions) ? <><Button size="sm" variant="ghost" icon="panelLeft" aria-label="Toggle sidebar" /><Button size="sm" variant="ghost" icon="chevronLeft" aria-label="Back" /><Button size="sm" variant="ghost" icon="chevronRight" aria-label="Forward" /></> : undefined} trailing={bool(p.actions) ? <><Button size="sm" variant="ghost" icon="search" aria-label="Search" /><Button size="sm">Share</Button></> : undefined} /></div>,
    code: (p) => `<TitleBar\n  title="${str(p.title)}"${p.trafficLights === "show" ? '\n  trafficLights="show"' : p.trafficLights === "space" ? "\n  trafficLights" : ""}${p.windowControls ? "\n  windowControls={{ onMinimize: () => api.minimize(), onMaximize: () => api.maximize(), onClose: () => api.close() }}" : ""}${p.actions ? '\n  leading={<Button size="sm" variant="ghost" icon="panelLeft" aria-label="Toggle sidebar" />}\n  trailing={<Button size="sm">Share</Button>}' : ""}\n/>`,
    cssBlocks: ["Title bar"], related: ["status-bar", "side-nav"], previewOn: "surface", previewFlush: true, previewAlign: "start",
  },
  {
    slug: "status-bar", name: "StatusBar", group: "Layout", description: "A thin strip of status items along the bottom of a window. Items with onClick are buttons.",
    usage: ["Sync state, branch and problems at the start; cursor position, encoding and zoom at the end.", "Keep items short; open a Popover or Drawer from an item for detail."],
    controls: { problems: { type: "boolean", default: true, doc: "Show a colored error item." } },
    extraProps: [{ name: "children / trailing", type: "ReactNode", description: "StatusBarItems at the start and at the end." }, { name: "StatusBarItem", type: "{ icon?, color?, onClick?, children }", description: "Plain text, or a button when onClick is set. color tints it." }],
    render: (p) => <div style={{ width: "100%" }}><StatusBar trailing={<><StatusBarItem>Ln 12, Col 4</StatusBarItem><StatusBarItem>UTF-8</StatusBarItem><StatusBarItem icon="bell" aria-label="Notifications" onClick={() => {}} /></>}><StatusBarItem icon="checkCheck" color="success">Synced</StatusBarItem><StatusBarItem icon="gitBranch" onClick={() => {}}>main</StatusBarItem>{bool(p.problems) && <StatusBarItem icon="xCircle" color="danger" onClick={() => {}}>2 errors</StatusBarItem>}</StatusBar></div>,
    code: (p) => `<StatusBar trailing={<><StatusBarItem>Ln 12, Col 4</StatusBarItem><StatusBarItem>UTF-8</StatusBarItem></>}>\n  <StatusBarItem icon="checkCheck" color="success">Synced</StatusBarItem>\n  <StatusBarItem icon="gitBranch" onClick={pickBranch}>main</StatusBarItem>${p.problems ? '\n  <StatusBarItem icon="xCircle" color="danger" onClick={showProblems}>2 errors</StatusBarItem>' : ""}\n</StatusBar>`,
    cssBlocks: ["Status bar"], related: ["title-bar"], previewOn: "surface", previewFlush: true, previewAlign: "end",
  },
  {
    slug: "divider", name: "Divider", group: "Blocks", description: "A horizontal rule, optionally thicker, spaced, or with centered content.",
    controls: { children: { type: "text", default: "" , doc: "Content centered between two lines." }, weight: { type: "select", options: ["default", "thick"], default: "default" }, spacing: { type: "select", options: ["none", "sm", "md", "lg"], default: "none" } },
    states: [{ name: "Plain", props: {} }, { name: "Thick", props: { weight: "thick" } }, { name: "Labeled", props: { children: "March 15, 2026" } }],
    extraProps: [{"name": "className", "type": "string"}],
    render: (p) => <div className="stack"><Text size="sm" tone="muted">Above</Text><Divider weight={opt(p.weight, "default")} spacing={opt(p.spacing, "none")}>{str(p.children) || undefined}</Divider><Text size="sm" tone="muted">Below</Text></div>,
    cssBlocks: ["Divider"],
  },
  {
    slug: "card", name: "Card", group: "Blocks", description: "A box with optional header, body and footer. Also the building block inside a Frame.",
    usage: ["Use title + description for the header; put controls in trailing.", "Ghost cards carry padding without a box, for content placed on a Frame."],
    controls: { title: { type: "text", default: "Card title" }, description: { type: "text", default: "A short description of what this card holds." }, children: { type: "text", default: "Body content goes here." }, variant: { type: "select", options: ["default", "surface", "elevated", "ghost"], default: "default" }, size: { type: "select", options: SIZES, default: "md" }, sections: { type: "select", options: ["", "column", "row"], default: "", doc: "Nested Cards as divided sections, stacked or side by side." }, trailing: { type: "boolean", doc: "Show a badge in the header trailing slot." }, footer: { type: "boolean", doc: "Show footer buttons." } },
    states: [{ name: "Default", props: {} }, { name: "Surface", props: { variant: "surface" } }, { name: "Elevated", props: { variant: "elevated" } }, { name: "With actions", props: { trailing: true, footer: true } }, { name: "Sections", props: { sections: "column", footer: true }, description: "Nested Cards as divided sections; the middle one grows and scrolls." }, { name: "Row sections", props: { sections: "row" }, description: "Side by side: a fixed pane and a growing surface pane." }],
    extraProps: [{"name": "sizeX / sizeY", "type": "\"sm\" | \"md\" | \"lg\"", "description": "Per-axis padding, overriding size."}, {"name": "grow", "type": "boolean", "description": "Fill a flex parent such as a Frame."}, {"name": "trailing", "type": "ReactNode", "description": "Right side of the header."}, {"name": "footer", "type": "ReactNode", "description": "Footer row, right-aligned. Any content."}, {"name": "titleSize", "type": "\"sm\" | \"md\" | \"lg\" | \"title\"", "default": "\"lg\"", "description": "TextPair size for the title."}, {"name": "titleAs", "type": "ElementType", "default": "\"h3\"", "description": "Tag used for the title, e.g. \"h2\", to fit the page's heading levels. titleSize controls the look."}, {"name": "sections", "type": "boolean | \"column\" | \"row\"", "description": "Children are Cards rendered as divided sections, stacked or side by side; a section with grow fills the remaining space. Sections keep their own variant, e.g. surface."}, {"name": "children", "type": "ReactNode", "description": "Body."}],
    render: (p) => str(p.sections) === "row" ? (
      <Card sections="row" variant={opt(p.variant, "default")} size={opt(p.size, "md")} title={str(p.title) || undefined} description={str(p.description) || undefined} trailing={bool(p.trailing) ? <Badge color="success" dot>Live</Badge> : undefined} footer={bool(p.footer) ? <><Button variant="ghost">Cancel</Button><Button variant="fill" color="primary">Save</Button></> : undefined}>
        <Card style={{ width: 300 }}><div className="stack">
          <div className="row"><Avatar name="Alex Barnes" shape="rounded" /><TextPair title="Alex Barnes" description="Software Engineer" className="grow" /><Badge color="success">95</Badge></div>
          <div className="row"><Button size="sm" variant="fill" color="primary" icon="checkCircle">Mark done</Button><Button size="sm" icon="pause">Pause</Button></div>
        </div></Card>
        <Card grow variant="surface"><div className="stack stack--tight">
          <div className="row"><Text size="label" tone="muted" className="grow">Step 3 · Send SMS</Text><Steps total={5} current={3} /></div>
          <Text as="p">Hello Alex, this is Corina from ByteLogic. I sent you an email about a job position we have open.</Text>
        </div></Card>
      </Card>
    ) : str(p.sections) === "column" ? (
      <Card sections variant={opt(p.variant, "default")} size={opt(p.size, "md")} title={str(p.title) || undefined} description={str(p.description) || undefined} trailing={bool(p.trailing) ? <Badge color="success" dot>Live</Badge> : undefined} footer={bool(p.footer) ? <><Text size="sm" tone="muted" className="grow">3 sections</Text><Button variant="fill" color="primary">Save</Button></> : undefined} style={{ height: 360 }}>
        <Card><Input size="sm" icon="search" placeholder="Filter" aria-label="Filter" /></Card>
        <Card grow><div className="stack stack--tight">{Array.from({ length: 12 }, (_, n) => <Text key={n}>Row {n + 1} scrolls inside the middle section.</Text>)}</div></Card>
        <Card><Text size="sm" tone="muted">12 rows</Text></Card>
      </Card>
    ) : (
      <Card variant={opt(p.variant, "default")} size={opt(p.size, "md")} title={str(p.title) || undefined} description={str(p.description) || undefined} trailing={bool(p.trailing) ? <Badge color="success" dot>Live</Badge> : undefined} footer={bool(p.footer) ? <><Button variant="ghost">Cancel</Button><Button variant="fill" color="primary">Save</Button></> : undefined}>{str(p.children) || undefined}</Card>
    ),
    code: (p) => str(p.sections) === "row"
      ? `<Card sections="row">\n  <Card style={{ width: 300 }}>\n    <div className="stack">\n      <div className="row"><Avatar name="Alex Barnes" shape="rounded" /><TextPair title="Alex Barnes" description="Software Engineer" className="grow" /><Badge color="success">95</Badge></div>\n      <div className="row"><Button size="sm" variant="fill" color="primary" icon="checkCircle">Mark done</Button><Button size="sm" icon="pause">Pause</Button></div>\n    </div>\n  </Card>\n  {/* grow fills the remaining width; sections keep their variant. */}\n  <Card grow variant="surface">\n    <div className="stack stack--tight">\n      <div className="row"><Text size="label" tone="muted" className="grow">Step 3 · Send SMS</Text><Steps total={5} current={3} /></div>\n      <Text as="p">Hello Alex…</Text>\n    </div>\n  </Card>\n</Card>`
      : str(p.sections) === "column"
      ? `<Card sections${p.variant !== "default" ? ` variant="${str(p.variant)}"` : ""}${p.size !== "md" ? ` size="${str(p.size)}"` : ""}${str(p.title) ? ` title="${str(p.title)}"` : ""}${str(p.description) ? ` description="${str(p.description)}"` : ""}${p.trailing ? ' trailing={<Badge color="success" dot>Live</Badge>}' : ""}${p.footer ? ' footer={<><Text size="sm" tone="muted" className="grow">3 sections</Text><Button variant="fill" color="primary">Save</Button></>}' : ""} style={{ height: 360 }}>\n  {/* Each child Card is a section with a divider between them. */}\n  <Card><Input size="sm" icon="search" placeholder="Filter" /></Card>\n  {/* grow fills the remaining height and scrolls. */}\n  <Card grow>{rows.map((r) => <Text key={r}>{r}</Text>)}</Card>\n  <Card><Text size="sm" tone="muted">12 rows</Text></Card>\n</Card>`
      : jsx("Card", { variant: p.variant !== "default" ? q(str(p.variant)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, title: str(p.title) ? q(str(p.title)) : undefined, description: str(p.description) ? q(str(p.description)) : undefined, trailing: p.trailing ? "{<Badge color=\"success\" dot>Live</Badge>}" : undefined, footer: p.footer ? "{<><Button variant=\"ghost\">Cancel</Button><Button variant=\"fill\" color=\"primary\">Save</Button></>}" : undefined }, str(p.children) ? [str(p.children)] : []),
    cssBlocks: ["Card"], related: ["frame", "banner", "product-card"],
  },
  {
    slug: "frame", name: "Frame", group: "Blocks", description: "A surface that groups cards with a small inset; ghost cards put content straight on it.",
    controls: { direction: { type: "select", options: ["column", "row"], default: "column" }, color: { type: "select", options: ["", "primary", "success", "warning", "danger"], default: "", doc: "Tints the surface with the color at 5%." } },
    extraProps: [{"name": "children", "type": "ReactNode", "description": "Cards. Use variant=\"ghost\" for content directly on the surface, grow to fill a row."}],
    render: (p) => <Frame direction={opt(p.direction, "column")} color={opt(p.color, undefined) as never}><Card variant="ghost"><TextPair size="lg" title="Section header" description="Brief description" /></Card><Card grow><TextPair size="lg" title="Section title" description="Section description" /></Card><Card variant="ghost"><Text tone="muted">Footer</Text></Card></Frame>,
    code: (p) => `<Frame${p.direction === "row" ? ' direction="row"' : ""}${str(p.color) ? ` color="${str(p.color)}"` : ""}>\n  <Card variant="ghost"><TextPair size="lg" title="Section header" description="Brief description" /></Card>\n  <Card grow><TextPair size="lg" title="Section title" description="Section description" /></Card>\n  <Card variant="ghost"><Text tone="muted">Footer</Text></Card>\n</Frame>`,
    cssBlocks: ["Frame"], related: ["card"], previewOn: "raised",
  },
  {
    slug: "swatch", name: "Swatch", group: "Blocks", description: "Color preview on a checkerboard with the code written over it.",
    controls: { color: { type: "text", default: "hsl(226 100% 59% / 0.8)" }, name: { type: "text", default: "--color-primary" }, size: { type: "select", options: SIZES, default: "md" } },
    extraProps: [{"name": "label", "type": "ReactNode", "description": "Text over the color; defaults to the color string. Pass \"\" to hide it."}],
    render: (p) => <Swatch color={str(p.color)} name={str(p.name) || undefined} size={opt(p.size, "md")} />,
    cssBlocks: ["Swatch"], related: ["color-picker"],
  },
  /* ---------------- Actions ---------------- */
  {
    slug: "button", name: "Button", group: "Actions", description: "The primary interactive element. Two axes: variant decides the style, color the accent.",
    usage: ["Default is raised. Use fill + primary for the main action, ghost for secondary actions in dense UI.", "A color on the default variant only tints the label.", "Icon-only buttons need an aria-label.", "On touch screens, <html data-touch=\"auto\"> makes buttons 44px tall and gives sm, xs and icon-only ones a 44px hit area without changing their look."],
    controls: { children: { type: "text", default: "Save changes" }, variant: { type: "select", options: VARIANTS, default: "default" }, color: { type: "select", options: COLORS, default: "default" }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, icon: { type: "select", options: ["", ...ICONS], default: "" }, trailingIcon: { type: "select", options: ["", ...ICONS], default: "" }, trailing: { type: "text", doc: "Content pushed to the end, e.g. a shortcut." }, block: { type: "boolean" }, disabled: { type: "boolean" }, focusableWhenDisabled: { type: "boolean", default: false, doc: "With disabled, the button keeps focus and stays in the tab order, but does nothing. For a button that becomes disabled while in use." } },
    states: [{ name: "Primary", props: { variant: "fill", color: "primary", icon: "check" } }, { name: "Default", props: {} }, { name: "Outline", props: { variant: "outline" } }, { name: "Flat danger", props: { variant: "flat", color: "danger", icon: "trash", children: "Delete" } }, { name: "Ghost small", props: { variant: "ghost", size: "sm" } }, { name: "Icon only", props: { children: "", icon: "settings" } }, { name: "Disabled", props: { disabled: true } }, { name: "New tab link", props: { children: "Open the tokens", trailingIcon: "arrowUpRight", href: "/tokens", target: "_blank" }, description: "A link with target=\"_blank\"." }, { name: "Keeps focus", props: { moveUp: true, focusableWhenDisabled: true }, description: "Move an item to the top with the keyboard: its button becomes disabled and keeps focus." }],
    extraProps: [{"name": "href", "type": "string", "description": "Render as a link (next/link)."}, {"name": "target / rel / download", "type": "string", "description": "Link attributes, together with href. Without it they do nothing."}, {"name": "active", "type": "boolean", "description": "Sets aria-current."}, {"name": "type", "type": "\"button\" | \"submit\"", "description": "Defaults to button."}, {"name": "onClick", "type": "(e) => void"}, {"name": "ref", "type": "Ref<HTMLButtonElement>"}, {"name": "…", "type": "Plus every native attribute of the underlying element (id, name, onChange, aria-*, data-*)."}],
    render: (p) => p.moveUp ? <MoveUpDemo /> : <Button variant={opt(p.variant, "default")} color={opt(p.color, "default")} size={opt(p.size, "md")} icon={opt(p.icon, undefined) as never} trailingIcon={opt(p.trailingIcon, undefined) as never} trailing={str(p.trailing) || undefined} block={bool(p.block)} disabled={bool(p.disabled)} focusableWhenDisabled={bool(p.focusableWhenDisabled)} href={str(p.href) || undefined} target={str(p.target) || undefined} aria-label={str(p.children) ? undefined : "Button"}>{str(p.children) || undefined}</Button>,
    code: (p) => p.moveUp
      ? `<Button size="sm" icon="arrowUp" disabled={index === 0} focusableWhenDisabled aria-label={\`Move ${"${item.name}"} up\`} onClick={() => moveUp(index)}>\n  Move up\n</Button>`
      : jsx("Button", { ...Object.fromEntries((["variant", "color", "size", "icon", "trailingIcon", "trailing", "href", "target"] as const).filter((k) => str(p[k]) && p[k] !== (k === "size" ? "md" : "default")).map((k) => [k, q(str(p[k]))])), block: bool(p.block), disabled: bool(p.disabled), focusableWhenDisabled: bool(p.focusableWhenDisabled) }, str(p.children) || undefined),
    cssBlocks: ["Button"], related: ["button-group", "copy-button", "dropdown"],
  },
  {
    slug: "button-group", name: "ButtonGroup", group: "Actions", description: "Joins buttons, choices, inputs and selects into one element with shared corners.",
    controls: { block: { type: "boolean" } },
    states: [{ name: "Buttons", props: { kind: "buttons" } }, { name: "Split", props: { kind: "split" } }, { name: "Radios", props: { kind: "radios" } }, { name: "Stepper", props: { kind: "stepper" } }],
    extraProps: [{"name": "children", "type": "ReactNode", "description": "Button, Choice (inline), Input, Select or Dropdown members. Only the outer corners stay rounded."}],
    render: (p) => {
      const kind = str(p.kind, "buttons");
      if (kind === "split") return <ButtonGroup block={bool(p.block)}><Button variant="fill" color="primary">Save</Button><Dropdown variant="fill" color="primary" hideChevron icon="chevronDown" triggerLabel="More" align="right"><ListItem label="Save and close" /><ListItem label="Save as template" /></Dropdown></ButtonGroup>;
      if (kind === "radios") return <ButtonGroup block={bool(p.block)}>{["Day", "Week", "Month"].map((v) => <Choice key={v} inline hideControl type="radio" name="pg-range" value={v} title={v} defaultChecked={v === "Week"} />)}</ButtonGroup>;
      if (kind === "stepper") return <ButtonGroup block={bool(p.block)}><Button icon="minus" aria-label="Decrease" /><Input type="number" defaultValue={2} aria-label="Quantity" style={{ width: 82 }} /><Button icon="plus" aria-label="Increase" /></ButtonGroup>;
      return <ButtonGroup block={bool(p.block)}><Button variant="flat" icon="copy">Copy</Button><Button variant="flat" icon="edit">Cut</Button><Button variant="flat" icon="file">Paste</Button></ButtonGroup>;
    },
    code: (p) => ({
      buttons: `<ButtonGroup>\n  <Button variant="flat" icon="copy">Copy</Button>\n  <Button variant="flat" icon="edit">Cut</Button>\n  <Button variant="flat" icon="file">Paste</Button>\n</ButtonGroup>`,
      split: `<ButtonGroup>\n  <Button variant="fill" color="primary">Save</Button>\n  <Dropdown variant="fill" color="primary" hideChevron icon="chevronDown" align="right">…</Dropdown>\n</ButtonGroup>`,
      radios: `<ButtonGroup>\n  <Choice inline hideControl type="radio" name="range" value="day" title="Day" />\n  …\n</ButtonGroup>`,
      stepper: `<ButtonGroup>\n  <Button icon="minus" aria-label="Decrease" />\n  <Input type="number" value={qty} />\n  <Button icon="plus" aria-label="Increase" />\n</ButtonGroup>`,
    })[str(p.kind, "buttons")] ?? "",
    cssBlocks: ["Button group"], related: ["button", "toolbar"],
  },
  {
    slug: "copy-button", name: "CopyButton", group: "Actions", description: "A Button that copies text, a promise or a function result to the clipboard and confirms.",
    usage: ["value is what gets copied: a string, a promise, or a function returning either.", "The icon switches to a check and the label to copiedLabel for two seconds."],
    controls: { children: { type: "text", default: "Copy link" }, valueKind: { type: "select", options: ["text", "function", "promise"], default: "text", doc: "What kind of value to copy." }, copiedLabel: { type: "text", default: "Copied" }, iconPosition: { type: "select", options: ["leading", "trailing", "none"], default: "leading" }, variant: { type: "select", options: VARIANTS, default: "default" }, size: { type: "select", options: SIZES, default: "md" } },
    render: (p) => { const kind = str(p.valueKind, "text"); const value = kind === "function" ? () => new Date().toISOString() : kind === "promise" ? new Promise<string>((r) => setTimeout(() => r("resolved later"), 300)) : "https://example.com/share/abc"; return <CopyButton value={value} copiedLabel={str(p.copiedLabel)} iconPosition={opt(p.iconPosition, "leading")} variant={opt(p.variant, "default")} size={opt(p.size, "md")} aria-label="Copy">{str(p.children) || undefined}</CopyButton>; },
    code: (p) => { const kind = str(p.valueKind, "text"); const value = kind === "function" ? "{() => buildShareLink()}" : kind === "promise" ? "{fetchShareLink()}" : q("https://example.com/share/abc"); return jsx("CopyButton", { value, copiedLabel: p.copiedLabel !== "Copied" ? q(str(p.copiedLabel)) : undefined, iconPosition: p.iconPosition !== "leading" ? q(str(p.iconPosition)) : undefined, variant: p.variant !== "default" ? q(str(p.variant)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined }, str(p.children) || undefined); },
    extraProps: [{ name: "value", type: "string | Promise<string> | (() => string | Promise<string>)", description: "What to copy. Functions are called on click and their result (or resolved value) is copied." }, { name: "onCopied", type: "(text: string) => void" }],
    cssBlocks: ["Button"], related: ["button"],
  },
  {
    slug: "action-bar", name: "ActionBar", group: "Actions", description: "Buttons in a row; the ones that do not fit move into a \"more\" menu.",
    usage: ["Pass actions as data so each one can render as a button or a menu item.", "Order matters: trailing actions are the first to overflow.", "The bar takes its container's width; drag the dashed box's corner to see actions fold into the menu."],
    controls: { width: { type: "number", default: 520, min: 120, max: 720, step: 10, doc: "Container width in px, to try the overflow." }, size: { type: "select", options: SIZES, default: "md" }, justify: { type: "select", options: ["start", "end"], default: "start", doc: "Alignment inside the bar, which grows to fill its row." }, icons: { type: "boolean", default: true }, header: { type: "boolean", doc: "Place the bar in a header row next to a title and a Save button." }, pinned: { type: "boolean", doc: "Add two actions with overflow=\"always\" that only ever show in the menu." } },
    states: [{ name: "Default", props: {} }, { name: "In a header row", props: { header: true, justify: "end", width: 720, size: "sm", icons: false }, description: "Next to a title and another button, the bar takes the free space and shows every action that fits." }, { name: "Always in the menu", props: { pinned: true }, description: "Skip and Remove have overflow=\"always\": the menu is always there and they never take inline room." }],
    extraProps: [{ name: "actions", type: "{ key, label, icon?, onClick?, href?, disabled?, danger?, variant?, color?, items?, overflow? }[]", description: "items (ListItems) makes the action a Dropdown inline and a submenu when it overflows. overflow=\"always\" keeps it in the menu even when there is room." }, { name: "moreLabel", type: "string", default: "\"More\"", description: "Accessible label of the overflow trigger." }],
    render: (p) => (
      <div className={bool(p.header) ? "row" : undefined} style={{ width: Number(p.width), minWidth: 80, maxWidth: "100%", padding: 4, outline: "1px dashed var(--color-border-strong)", resize: "horizontal", overflow: "hidden" }} title="Drag the corner to resize">
        {bool(p.header) && <TextPair size="lg" title="Fullstack Engineer" description="ByteLogic · 12 candidates" className="grow" />}
        <ActionBar size={opt(p.size, "md")} justify={opt(p.justify, "start")} actions={[
          { key: "edit", label: "Edit", icon: bool(p.icons) ? "edit" : undefined, variant: "fill", color: "primary" },
          { key: "share", label: "Share", icon: bool(p.icons) ? "send" : undefined },
          { key: "duplicate", label: "Duplicate", icon: bool(p.icons) ? "copy" : undefined },
          { key: "move", label: "Move to", icon: bool(p.icons) ? "inbox" : undefined, items: <><ListItem label="Inbox" /><ListItem label="Archive" /><ListItem label="Trash" /></> },
          { key: "archive", label: "Archive", icon: bool(p.icons) ? "archive" : undefined },
          { key: "delete", label: "Delete", icon: bool(p.icons) ? "trash" : undefined, danger: true },
          ...(bool(p.pinned) ? ([{ key: "skip", label: "Skip this step", icon: bool(p.icons) ? "arrowRight" : undefined, overflow: "always" }, { key: "remove", label: "Remove from pipeline", icon: bool(p.icons) ? "xCircle" : undefined, danger: true, overflow: "always" }] as Action[]) : []),
        ]} />
        {bool(p.header) && <Button size={opt(p.size, "md")} variant="fill" color="primary">Save</Button>}
      </div>
    ),
    code: (p) => `${p.header ? '<div className="row">\n  <TextPair size="lg" title="Fullstack Engineer" className="grow" />\n  ' : ""}<ActionBar${p.size !== "md" ? ` size="${str(p.size)}"` : ""}${p.justify === "end" ? ' justify="end"' : ""} actions={[\n  { key: "edit", label: "Edit", icon: "edit", variant: "fill", color: "primary", onClick: edit },\n  { key: "share", label: "Share", icon: "send", onClick: share },\n  { key: "duplicate", label: "Duplicate", icon: "copy", onClick: duplicate },\n  { key: "move", label: "Move to", icon: "inbox", items: <><ListItem label="Inbox" /><ListItem label="Archive" /></> },\n  { key: "archive", label: "Archive", icon: "archive", onClick: archive },\n  { key: "delete", label: "Delete", icon: "trash", danger: true, onClick: remove },\n${p.pinned ? '  { key: "skip", label: "Skip this step", icon: "arrowRight", overflow: "always", onClick: skip },\n  { key: "remove", label: "Remove from pipeline", icon: "xCircle", danger: true, overflow: "always", onClick: removeFromPipeline },\n' : ""}]} />${p.header ? '\n  <Button variant="fill" color="primary">Save</Button>\n</div>' : ""}`,
    cssBlocks: ["Action bar"], related: ["button", "dropdown", "toolbar"],
  },
  {
    slug: "toggle-button", name: "ToggleButton", group: "Actions", description: "A Button that stays pressed. Same variants, colors, sizes and icons as Button.",
    usage: ["For a setting that is on or off, like Bold in an editor or a sidebar toggle. For one choice out of several, use Segmented or inline radio Choices.", "Keep the label the same in both states; the pressed look and aria-pressed say whether it is on.", "Pressed shows the button's color on a soft tint (primary by default). The fill variant is a regular raised button while off and solid while on.", "Icon-only toggles need an aria-label. Join related toggles in a ButtonGroup or a Toolbar."],
    controls: { children: { type: "text", default: "Bold" }, variant: { type: "select", options: VARIANTS, default: "default" }, color: { type: "select", options: COLORS, default: "default" }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, icon: { type: "select", options: ["", ...ICONS], default: "bold" }, trailingIcon: { type: "select", options: ["", ...ICONS], default: "" }, defaultPressed: { type: "boolean", doc: "Initial state when uncontrolled." }, disabled: { type: "boolean" } },
    states: [{ name: "In a ButtonGroup", props: { kind: "group" } }, { name: "Off", props: {} }, { name: "On", props: { defaultPressed: true } }, { name: "Icon only", props: { children: "", defaultPressed: true } }, { name: "Ghost", props: { variant: "ghost", defaultPressed: true } }, { name: "Fill", props: { variant: "fill", color: "primary", defaultPressed: true } }, { name: "Fill, off", props: { variant: "fill", color: "primary" } }, { name: "Disabled", props: { disabled: true, defaultPressed: true } }],
    extraProps: [{ name: "pressed", type: "boolean", description: "Controlled pressed state." }, { name: "onPressedChange", type: "(pressed: boolean) => void" }, { name: "…", type: "Every Button prop except href and active, plus native button attributes." }],
    render: (p) => {
      const shared = { variant: opt(p.variant, "default"), color: opt(p.color, "default"), size: opt(p.size, "md"), disabled: bool(p.disabled) } as const;
      if (p.kind === "group") return <ButtonGroup>{(["bold", "italic", "underline"] as const).map((i) => <ToggleButton key={i} {...shared} icon={i} aria-label={i[0].toUpperCase() + i.slice(1)} defaultPressed={i === "bold"} />)}</ButtonGroup>;
      return <ToggleButton key={String(bool(p.defaultPressed))} {...shared} icon={opt(p.icon, undefined) as never} trailingIcon={opt(p.trailingIcon, undefined) as never} defaultPressed={bool(p.defaultPressed)} aria-label={str(p.children) ? undefined : "Bold"}>{str(p.children) || undefined}</ToggleButton>;
    },
    code: (p) => p.kind === "group"
      ? `<ButtonGroup>\n  <ToggleButton icon="bold" aria-label="Bold" pressed={bold} onPressedChange={setBold} />\n  <ToggleButton icon="italic" aria-label="Italic" pressed={italic} onPressedChange={setItalic} />\n  <ToggleButton icon="underline" aria-label="Underline" pressed={underline} onPressedChange={setUnderline} />\n</ButtonGroup>`
      : jsx("ToggleButton", { variant: p.variant && p.variant !== "default" ? q(p.variant) : undefined, color: p.color && p.color !== "default" ? q(p.color) : undefined, size: p.size && p.size !== "md" ? q(p.size) : undefined, icon: p.icon ? q(p.icon) : undefined, trailingIcon: p.trailingIcon ? q(p.trailingIcon) : undefined, "aria-label": str(p.children) ? undefined : q("Bold"), defaultPressed: bool(p.defaultPressed), disabled: bool(p.disabled) }, str(p.children) || undefined),
    cssBlocks: ["Button", "Toggle button"], related: ["button", "button-group", "toolbar", "segmented"],
  },
  {
    slug: "toolbar", name: "Toolbar", group: "Actions", description: "A raised bar of grouped controls with separators. Members keep their own styles.",
    controls: { variant: { type: "select", options: ["default", "ghost"], default: "default" }, block: { type: "boolean" } },
    extraProps: [{"name": "children", "type": "ReactNode", "description": "ToolbarGroup elements; groups get a separator between them. ToolbarGroup accepts end to push it to the far side; ToolbarSeparator adds a line inside a group."}, {"name": "aria-label", "type": "string"}],
    render: (p) => <Toolbar variant={opt(p.variant, "default")} block={bool(p.block)} aria-label="Formatting"><ToolbarGroup>{(["alignLeft", "alignCenter", "alignRight"] as const).map((i, n) => <Choice key={i} inline hideControl type="radio" name="pg-align" value={i} icon={i} title="" aria-label={i} defaultChecked={n === 0} />)}</ToolbarGroup><ToolbarGroup><ToggleButton variant="ghost" icon="dollar" aria-label="Currency" /><ToggleButton variant="ghost" icon="percent" aria-label="Percent" /></ToolbarGroup><ToolbarGroup end><Button variant="fill">Save</Button></ToolbarGroup></Toolbar>,
    code: (p) => `<Toolbar${p.variant === "ghost" ? ' variant="ghost"' : ""}${p.block ? " block" : ""} aria-label="Formatting">\n  <ToolbarGroup>\n    <Choice inline hideControl type="radio" name="align" value="left" icon="alignLeft" title="" aria-label="Align left" />\n    …\n  </ToolbarGroup>\n  <ToolbarGroup>\n    <ToggleButton variant="ghost" icon="dollar" aria-label="Currency" />\n  </ToolbarGroup>\n  <ToolbarGroup end>\n    <Button variant="fill">Save</Button>\n  </ToolbarGroup>\n</Toolbar>`,
    cssBlocks: ["Toolbar"], related: ["button-group", "composer"],
  },
  /* ---------------- Status ---------------- */
  {
    slug: "steps", name: "Steps", group: "Status", description: "A row of dots showing progress through a fixed number of steps.",
    controls: { total: { type: "number", default: 5, min: 1, max: 12 }, current: { type: "number", default: 3, min: 0, max: 12 } },
    render: (p) => <Steps total={Number(p.total)} current={Number(p.current)} />,
    cssBlocks: ["Steps"], related: ["badge", "questionnaire"],
  },
  {
    slug: "badge", name: "Badge", group: "Status", description: "Small label for status and counts. Same variant and color axes as Button.",
    controls: { children: { type: "text", default: "Active" }, variant: { type: "select", options: VARIANTS, default: "default" }, color: { type: "select", options: COLORS, default: "default" }, dot: { type: "boolean" }, icon: { type: "select", options: ["", ...ICONS], default: "" } },
    states: [{ name: "Default", props: {} }, { name: "Success dot", props: { color: "success", dot: true } }, { name: "Flat warning", props: { variant: "flat", color: "warning", children: "Pending" } }, { name: "Fill danger", props: { variant: "fill", color: "danger", children: "Failed", icon: "x" } }, { name: "Outline", props: { variant: "outline", color: "primary" } }],
    extraProps: [{"name": "children", "type": "ReactNode"}, {"name": "className", "type": "string"}],
    render: (p) => <Badge variant={opt(p.variant, "default")} color={opt(p.color, "default")} dot={bool(p.dot)} icon={opt(p.icon, undefined) as never}>{str(p.children)}</Badge>,
    cssBlocks: ["Badge"], related: ["banner", "token"],
  },
  {
    slug: "banner", name: "Banner", group: "Status", description: "A card-shaped message with an icon, colored like a badge. Flat tint by default.",
    controls: { title: { type: "text", default: "Your trial expires in 3 days." }, description: { type: "text", default: "Upgrade to keep access to all features." }, variant: { type: "select", options: VARIANTS, default: "flat" }, color: { type: "select", options: COLORS, default: "default" }, actions: { type: "boolean" }, actionsPosition: { type: "select", options: ["end", "bottom"], default: "end" }, dismissible: { type: "boolean" } },
    states: [{ name: "Info", props: { color: "primary", title: "A new software update is available.", description: "" } }, { name: "Success", props: { color: "success", title: "Your changes have been saved.", description: "" } }, { name: "Warning", props: { color: "warning", actions: true } }, { name: "Actions below", props: { color: "primary", actions: true, actionsPosition: "bottom" } }, { name: "Danger", props: { color: "danger", title: "Payment failed.", description: "Update your billing information to continue.", dismissible: true } }],
    extraProps: [{"name": "icon", "type": "IconName | null", "description": "Defaults to an icon matching the color; null hides it."}, {"name": "actions", "type": "ReactNode", "description": "Buttons or links at the end."}, {"name": "onDismiss", "type": "() => void", "description": "Shows the dismiss button."}],
    render: (p) => <Banner variant={opt(p.variant, "flat")} color={opt(p.color, "default")} title={str(p.title)} description={str(p.description) || undefined} actions={bool(p.actions) ? <Button size="sm" variant="fill" color={opt(p.color, "default") === "default" ? "primary" : (opt(p.color, "primary") as never)}>Upgrade</Button> : undefined} actionsPosition={opt(p.actionsPosition, "end")} onDismiss={bool(p.dismissible) ? () => {} : undefined} />,
    cssBlocks: ["Banner"], related: ["badge", "toast"],
  },
  {
    slug: "toast", name: "Toast", group: "Status", description: "Temporary messages in a corner. Call toast() from anywhere; mount one Toaster.",
    usage: ["Temporary toasts leave on their own; permanent and urgent ones wait to be dismissed.", "Urgent toasts never stack. Hover the stack to spread it.", "Toasts show above everything, open dialogs too, where they can be clicked and are announced. Tab reaches them after the dialog's own content; F6 jumps to them and back from anywhere.", "Stacking order, lowest first: page; sticky bars (Navbar, BottomBar); non-modal Modal and Drawer; hover cards, popovers, menus and tooltips; modal dialogs (Modal, Drawer, ConfirmDialog, ImageViewer, Tour), newest on top; toasts.", "Bottom toasts stay above a BottomBar without any setup. For a bar of your own, set its height: :root { --toast-bottom-offset: calc(56px + env(safe-area-inset-bottom)); }. The larger of the two counts, and top toasts ignore both."],
    controls: { title: { type: "text", default: "Brew log saved" }, description: { type: "text", default: "Your notes are in the log." }, color: { type: "select", options: COLORS, default: "success" }, icon: { type: "select", options: ["", ...ICONS], default: "", doc: "Defaults to an icon matching the color." }, mode: { type: "select", options: ["temporary", "permanent", "urgent"], default: "temporary" }, dismissible: { type: "boolean", default: true }, position: { type: "select", options: ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"], default: "bottom-center" }, drawer: { type: "boolean", doc: "Docs only: show the toast from inside an open Drawer." } },
    states: [{ name: "Default", props: {} }, { name: "Over a drawer", props: { drawer: true, title: "Address saved", description: "" }, description: "Open the drawer and save: the toast shows over it, can be clicked, and stays when the drawer closes." }],
    render: (p) => <ToastDemo p={p} />,
    code: (p) => `const id = toast({\n  title: "${str(p.title)}",\n  description: "${str(p.description)}",\n  color: "${str(p.color)}",${str(p.icon) ? `\n  icon: "${str(p.icon)}",` : ""}\n  mode: "${str(p.mode)}",${bool(p.dismissible) ? "" : "\n  dismissible: false,"}\n  // actions: (dismiss) => <Button onClick={dismiss}>Undo</Button>,\n});\n// toast.dismiss(id); toast.clear();\n\n// once, near the root:\n<Toaster position="${str(p.position)}" />`,
    extraProps: [{ name: "actions", type: "(dismiss) => ReactNode", description: "Buttons under the text; call dismiss to close." }, { name: "content", type: "(dismiss) => ReactNode", description: "Replaces the whole body." }, { name: "duration", type: "number", default: "5000", description: "Milliseconds before a temporary toast leaves." }],
    cssBlocks: ["Toast"], related: ["banner", "bottom-bar"],
  },
  {
    slug: "spinner", name: "Spinner", group: "Status", description: "Rotating arc for loading, sized like an icon.",
    controls: { size: { type: "select", options: SIZES, default: "md" }, label: { type: "text", default: "Loading" } },
    extraProps: [{"name": "className", "type": "string"}],
    render: (p) => <Spinner size={opt(p.size, "md")} label={str(p.label)} />,
    cssBlocks: ["Spinner"], related: ["shimmer"],
  },
  {
    slug: "shimmer", name: "Shimmer", group: "Status", description: "A light sweep across text for things in progress.",
    controls: { children: { type: "text", default: "Thinking about the next step…" }, active: { type: "boolean", default: true } },
    extraProps: [{"name": "as", "type": "ElementType", "description": "Tag to render, defaults to span."}],
    render: (p) => <Shimmer active={bool(p.active)}>{str(p.children)}</Shimmer>,
    cssBlocks: ["Shimmer"], related: ["spinner", "task-list"],
  },
  {
    slug: "progress", name: "Progress", group: "Status", description: "A bar showing how much is done. Leave out the value for an indeterminate one.",
    usage: ["thresholds mark where the fill changes color, e.g. warning from 70% and danger from 90%; at is a percentage of the bar.", "Each mark gets a small label under it (\"70%\" unless you pass label); hideThresholdLabels leaves them out.", "With segments, the segment a mark falls in and the filled ones after it take the mark's color."],
    controls: { value: { type: "number", default: 64, min: 0, max: 100 }, indeterminate: { type: "boolean", doc: "Leave value out." }, color: { type: "select", options: COLORS, default: "default" }, size: { type: "select", options: SIZES, default: "md" }, showValue: { type: "boolean", default: true }, segments: { type: "number", default: 0, min: 0, max: 32, doc: "Bar only: that many separate segments, filled by value. 0 for a continuous bar." }, thresholds: { type: "select", options: ["none", "70", "70, 90"], default: "none", tsType: "{ at, color, label? }[]", doc: "Marks where the fill changes color. Demo: warning at 70, danger at 90." }, hideThresholdLabels: { type: "boolean", doc: "Hide the labels under the marks." }, label: { type: "text", default: "Upload" }, heading: { type: "boolean", doc: "Demo: the label and used / limit above the bar, with Text." }, over: { type: "boolean", doc: "Demo, with heading: past the limit, with a note under the bar." } },
    states: [{ name: "Bar", props: {} }, { name: "Build minutes", props: { value: 76, segments: 24, color: "success", size: "lg", thresholds: "70, 90", showValue: false, label: "Build minutes", heading: true }, description: "Segments past 70% turn warning; the used number takes the color of the last mark reached." }, { name: "Thresholds", props: { value: 82, color: "primary", thresholds: "70, 90", label: "Storage" }, description: "A continuous bar: the fill past each mark takes its color." }, { name: "Quota warning", props: { value: 92, color: "warning", label: "Storage" } }, { name: "Over the limit", props: { value: 100, color: "danger", showValue: false, label: "Build minutes", heading: true, over: true }, description: "Full bar in danger, the used number in danger and a note under the bar, all with Text." }, { name: "Indeterminate", props: { indeterminate: true, color: "primary" } }, { name: "Segmented meter", props: { segments: 3, value: 67, color: "primary", size: "sm", showValue: false, label: "Relationship" }, description: "2 of 3 segments: value/max rounded to whole segments." }],
    extraProps: [{ name: "max", type: "number", default: "100" }],
    render: (p) => {
      const thresholds = progressThresholds(p.thresholds);
      const value = bool(p.indeterminate) ? undefined : num(p.value, 64);
      const bar = <Progress segments={num(p.segments, 0) || undefined} value={value} color={opt(p.color, "default")} size={opt(p.size, "md")} showValue={bool(p.showValue)} thresholds={thresholds} hideThresholdLabels={bool(p.hideThresholdLabels)} label={str(p.label)} />;
      if (!bool(p.heading) || value === undefined) return <div style={{ width: "100%", maxWidth: 320, display: "flex", justifyContent: "center" }}>{bar}</div>;
      // The used number takes the color of the last mark reached.
      const over = bool(p.over);
      const reached = over ? "danger" : thresholds?.filter((t) => t.at <= value).at(-1)?.color;
      return (
        <div className="stack stack--tight" style={{ width: "100%", maxWidth: 360 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <Text as="span" size="sm" weight="medium">{str(p.label)}</Text>
            <Text as="span" size="sm" tone="muted" numeric><strong style={{ color: reached ? `var(--color-${reached})` : "var(--color-text)" }}>{over ? "1,120" : (value * 10).toLocaleString()}</strong> / 1,000 min</Text>
          </div>
          {bar}
          {over && <Text size="sm" style={{ color: "var(--color-danger)" }}>120 min over the limit</Text>}
        </div>
      );
    },
    code: (p) => {
      const t = progressThresholds(p.thresholds);
      const el = jsx("Progress", { segments: num(p.segments, 0) ? `{${num(p.segments, 0)}}` : undefined, value: p.indeterminate ? undefined : `{${num(p.value, 64)}}`, color: p.color !== "default" ? q(str(p.color)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, showValue: bool(p.showValue), thresholds: t ? `{[${t.map((x) => `{ at: ${x.at}, color: "${x.color}" }`).join(", ")}]}` : undefined, hideThresholdLabels: t && bool(p.hideThresholdLabels), label: q(str(p.label)) });
      if (!p.heading || p.indeterminate) return el;
      const reached = t?.filter((x) => x.at <= num(p.value, 64)).at(-1)?.color;
      return `<div className="stack stack--tight">\n  <div className="row" style={{ justifyContent: "space-between" }}>\n    <Text size="sm" weight="medium">${str(p.label)}</Text>\n    <Text size="sm" tone="muted" numeric>\n      <strong${reached ? ` style={{ color: "var(--color-${reached})" }}` : ""}>${(num(p.value, 64) * 10).toLocaleString()}</strong> / 1,000 min\n    </Text>\n  </div>\n  ${el.replace(/\n/g, "\n  ")}\n</div>`;
    },
    cssBlocks: ["Progress"], related: ["circular-progress", "spinner", "steps"],
  },
  {
    slug: "circular-progress", name: "CircularProgress", group: "Status", description: "Progress as a circle, in the same sizes as Avatar. Leave out the value for an indeterminate one.",
    usage: ["Sizes match Avatar, so it lines up in the same rows and slots.", "showValue puts the percentage in the middle; it reads best from md up.", "thresholds change the color by the last mark reached, e.g. warning from 70 and danger from 90.", "Thickness is --circular-progress-thickness, in units of a 100-wide box, so it scales with the size."],
    controls: { value: { type: "number", default: 64, min: 0, max: 100 }, indeterminate: { type: "boolean", doc: "Leave value out." }, size: { type: "select", options: ["xs", "sm", "md", "lg", "xl", "2xl"], default: "xl" }, color: { type: "select", options: COLORS, default: "default" }, thresholds: { type: "boolean", doc: "Demo: warning from 70, danger from 90; inverted, warning at 30 and danger at 10." }, inverted: { type: "boolean", doc: "Starts full and empties counterclockwise; thresholds apply at or below their mark." }, showValue: { type: "boolean", default: true }, label: { type: "text", default: "Upload" } },
    states: [{ name: "Default", props: {} }, { name: "Small", props: { size: "sm", showValue: false, color: "primary" } }, { name: "Thresholds", props: { value: 92, thresholds: true } }, { name: "Countdown", props: { value: 24, inverted: true, thresholds: true, label: "Time left" }, description: "Empties counterclockwise and turns warning at 30, danger at 10." }, { name: "Indeterminate", props: { indeterminate: true, size: "md", color: "primary" } }, { name: "Icon", props: { value: 40, color: "primary", showValue: false, icon: "download", label: "Downloading" }, description: "Children replace the value in the middle; an Icon scales with the size and takes the circle's color." }],
    extraProps: [{ name: "max", type: "number", default: "100" }, { name: "children", type: "ReactNode", description: "Content in the middle instead of the value, e.g. <Icon name=\"download\" />." }],
    render: (p) => <CircularProgress value={bool(p.indeterminate) ? undefined : num(p.value, 64)} size={opt(p.size, "xl")} color={opt(p.color, "default")} thresholds={bool(p.thresholds) ? (bool(p.inverted) ? [{ at: 30, color: "warning" }, { at: 10, color: "danger" }] : [{ at: 70, color: "warning" }, { at: 90, color: "danger" }]) : undefined} inverted={bool(p.inverted)} showValue={bool(p.showValue)} label={str(p.label)}>{p.icon ? <Icon name={p.icon as IconName} /> : undefined}</CircularProgress>,
    code: (p) => p.icon ? `<CircularProgress value={${num(p.value, 64)}}${p.size !== "md" ? ` size="${str(p.size)}"` : ""}${p.color !== "default" ? ` color="${str(p.color)}"` : ""} label="${str(p.label)}">\n  <Icon name="${str(p.icon)}" />\n</CircularProgress>` : jsx("CircularProgress", { value: p.indeterminate ? undefined : `{${num(p.value, 64)}}`, size: p.size !== "md" ? q(str(p.size)) : undefined, color: p.color !== "default" ? q(str(p.color)) : undefined, thresholds: p.thresholds ? (p.inverted ? '{[{ at: 30, color: "warning" }, { at: 10, color: "danger" }]}' : '{[{ at: 70, color: "warning" }, { at: 90, color: "danger" }]}') : undefined, inverted: bool(p.inverted), showValue: bool(p.showValue), label: q(str(p.label)) }),
    cssBlocks: ["Circular progress"], related: ["progress", "gauge", "spinner"],
  },
  {
    slug: "empty-state", name: "EmptyState", group: "Status", description: "What a screen shows when there is nothing in it yet: an icon, a short explanation and the action that fills it.",
    usage: ["Say what will appear here and how to make it appear; one primary action is usually enough.", "Use size sm inside panels, table bodies and drawers."],
    controls: { title: { type: "text", default: "No projects yet" }, description: { type: "text", default: "Projects group your documents and the people working on them." }, icon: { type: "select", options: ["", ...ICONS], default: "briefcaseBusiness" }, size: { type: "select", options: ["sm", "md"], default: "md" }, bordered: { type: "boolean" }, actions: { type: "boolean", default: true, doc: "ReactNode: buttons under the text." } },
    states: [{ name: "Page", props: {} }, { name: "Search", props: { icon: "search", title: "No results for “brew”", description: "Try a different word or clear the filters.", size: "sm", actions: false } }, { name: "Bordered", props: { bordered: true } }],
    render: (p) => <div style={{ width: "100%" }}><EmptyState icon={opt(p.icon, undefined) as never} title={str(p.title)} description={str(p.description) || undefined} size={opt(p.size, "md")} bordered={bool(p.bordered)} actions={bool(p.actions) ? <><Button variant="fill" color="primary" icon="plus">New project</Button><Button variant="ghost">Import</Button></> : undefined} /></div>,
    code: (p) => jsx("EmptyState", { icon: p.icon ? q(str(p.icon)) : undefined, title: q(str(p.title)), description: p.description ? q(str(p.description)) : undefined, size: p.size === "sm" ? q("sm") : undefined, bordered: bool(p.bordered), actions: p.actions ? '{<Button variant="fill" color="primary" icon="plus">New project</Button>}' : undefined }),
    cssBlocks: ["Empty state"], related: ["banner", "card"],
  },
  /* ---------------- Inputs ---------------- */
  {
    slug: "input", name: "Input", group: "Inputs", description: "Text field. Inside it: an icon, leading and trailing content (muted, e.g. a currency or a shortcut). Joined to it: boxed prepend and append addons. Wrap in Field for label and hint.",
    controls: { placeholder: { type: "text", default: "you@example.com" }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, icon: { type: "select", options: ["", ...ICONS], default: "" }, leading: { type: "text", doc: "Any content inside the field before the value (ReactNode): muted text, a Badge, tokens" }, trailing: { type: "text", doc: "Any content inside the field after the value (ReactNode): muted text, a Badge, a Button" }, prepend: { type: "text", doc: "Boxed addon joined before the field" }, append: { type: "text", doc: "Boxed addon joined after the field" }, mono: { type: "boolean" }, width: { type: "number", default: 0, min: 0, max: 480, step: 10, doc: "style={{ width }}: the whole box in px. 0 leaves it to the layout." }, disabled: { type: "boolean" }, label: { type: "text", default: "Email", doc: "Field label" }, hint: { type: "text", doc: "Field hint" }, error: { type: "boolean", doc: "Field error state" } },
    states: [{ name: "Plain", props: {} }, { name: "Fixed width", props: { width: 160, label: "Postcode", placeholder: "1200-195" } }, { name: "With icon", props: { icon: "search", placeholder: "Search…", label: "" } }, { name: "Leading and trailing", props: { leading: "$", trailing: "USD", placeholder: "0.00", label: "Amount", mono: true } }, { name: "Addons", props: { prepend: "https://", append: ".com", placeholder: "yoursite", label: "Site" } }, { name: "Error", props: { error: true, hint: "Invalid address.", mono: true } }],
    extraProps: [{"name": "value / defaultValue", "type": "string", "description": "Controlled with onChange, or uncontrolled."}, {"name": "onChange", "type": "(e: ChangeEvent<HTMLInputElement>) => void"}, {"name": "type", "type": "string", "description": "Any input type: text, email, number, password… With search, the browser's clear button shows as an x icon in the theme's colors."}, {"name": "style / containerStyle / className", "type": "CSSProperties / CSSProperties / string", "description": "Widths in style (width, minWidth, maxWidth and their inline-size forms) size the whole visible box, with its padding, icons and addons; the rest of style goes to the <input>. className and containerStyle are on the box, and containerStyle wins."}, {"name": "wrap", "type": "boolean", "description": "Field grows and wraps its leading content (used by TokenInput)."}, {"name": "ref", "type": "Ref<HTMLInputElement>"}, {"name": "…", "type": "Plus every native attribute of the underlying element (id, name, onChange, aria-*, data-*)."}, {"name": "Field", "type": "{ label?, hint?, error?, children }", "description": "Wrapper component that adds the label above and hint below."}],
    render: (p) => <Field label={str(p.label) || undefined} hint={str(p.hint) || undefined} error={bool(p.error)}><Input placeholder={str(p.placeholder)} size={opt(p.size, "md")} icon={opt(p.icon, undefined) as never} leading={str(p.leading) || undefined} trailing={str(p.trailing) || undefined} prepend={str(p.prepend) || undefined} append={str(p.append) || undefined} mono={bool(p.mono)} disabled={bool(p.disabled)} style={num(p.width, 0) ? { width: num(p.width, 0) } : undefined} /></Field>,
    code: (p) => `<Field${p.label ? ` label="${str(p.label)}"` : ""}${p.hint ? ` hint="${str(p.hint)}"` : ""}${p.error ? " error" : ""}>\n  <Input placeholder="${str(p.placeholder)}"${p.size !== "md" ? ` size="${str(p.size)}"` : ""}${p.icon ? ` icon="${str(p.icon)}"` : ""}${p.leading ? ` leading="${str(p.leading)}"` : ""}${p.trailing ? ` trailing="${str(p.trailing)}"` : ""}${p.prepend ? ` prepend="${str(p.prepend)}"` : ""}${p.append ? ` append="${str(p.append)}"` : ""}${p.mono ? " mono" : ""}${num(p.width, 0) ? ` style={{ width: ${num(p.width, 0)} }}` : ""}${p.disabled ? " disabled" : ""} />\n</Field>`,
    cssBlocks: ["Input"], related: ["select", "autocomplete", "token-input"],
  },
  {
    slug: "textarea", name: "Textarea", group: "Inputs", description: "Multi-line Input in the same field frame; grows with content from a min height up to a max height.",
    controls: { placeholder: { type: "text", default: "Describe the ideal candidate…" }, minHeight: { type: "text", tsType: "string | number", default: "5em", doc: "Starting height before content grows it. Any CSS length." }, size: { type: "select", options: SIZES, default: "md" }, mono: { type: "boolean" }, mentions: { type: "boolean", doc: "Type @ for people." } },
    states: [{ name: "Default", props: {} }, { name: "Mentions", props: { mentions: true, placeholder: "Type @ to mention someone" } }],
    extraProps: [{ name: "maxHeight", type: "string | number", default: "240", description: "Stops growing here and scrolls." }, { name: "mentions", type: "{ trigger, items, onSelect?, token?, toText? }[]", description: "Suggestion menus at the caret, as in Composer; picked items show as tokens. toText stores something else than what shows, e.g. (o) => `{{${o.value}}}`, and text that already has it shows tokens too." }, { name: "onValueChange", type: "(value: string) => void", description: "The text after every change. Use it instead of onChange with mentions, whose event has the text as shown." }, { name: "...textarea props", type: "TextareaHTMLAttributes", description: "value, onChange, disabled and the rest." }],
    render: (p) => <Textarea placeholder={str(p.placeholder)} minHeight={str(p.minHeight) || undefined} size={opt(p.size, "md")} mono={bool(p.mono)} mentions={bool(p.mentions) ? [mentionPeople] : undefined} />,
    code: (p) => jsx("Textarea", { placeholder: q(str(p.placeholder)), minHeight: str(p.minHeight) && p.minHeight !== "5em" ? q(str(p.minHeight)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, mono: bool(p.mono), mentions: p.mentions ? '{[{ trigger: "@", items: people }]}' : undefined, onValueChange: p.mentions ? "{setText}" : undefined }),
    cssBlocks: ["Input", "Mentions"], related: ["input", "composer"],
  },
  {
    slug: "select", name: "Select", group: "Inputs", description: "The native select styled as an input or a button. Rich options where the browser supports customizable selects.",
    controls: { look: { type: "select", options: ["input", "button"], default: "input" }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, icon: { type: "select", options: ["", ...ICONS], default: "" }, placeholder: { type: "text" }, descriptions: { type: "boolean", default: true, doc: "Demo: a description under each option." }, disabled: { type: "boolean" } },
    states: [{ name: "With descriptions", props: {} }, { name: "Without descriptions", props: { descriptions: false } }, { name: "Button look", props: { look: "button", descriptions: false } }],
    extraProps: [{"name": "options", "type": "{ value, label, icon?, description?, disabled? }[]", "description": "Or pass <option> children."}, {"name": "prepend", "type": "ReactNode", "description": "Label inside the control before the value, e.g. Minimum."}, {"name": "value / defaultValue", "type": "string"}, {"name": "onChange", "type": "(e: ChangeEvent<HTMLSelectElement>) => void"}, {"name": "block", "type": "boolean"}, {"name": "…", "type": "Plus every native attribute of the underlying element (id, name, onChange, aria-*, data-*)."}],
    render: (p) => <Select look={opt(p.look, "input")} size={opt(p.size, "md")} icon={opt(p.icon, undefined) as never} placeholder={str(p.placeholder) || undefined} defaultValue={str(p.placeholder) ? "" : "editor"} disabled={bool(p.disabled)} options={[{ value: "viewer", label: "Viewer", icon: "eye", description: "Can read" }, { value: "editor", label: "Editor", icon: "edit", description: "Can read and write" }, { value: "admin", label: "Admin", icon: "settings", description: "Full access" }].map((o) => ({ ...o, icon: o.icon as IconName, description: bool(p.descriptions) ? o.description : undefined }))} />,
    code: (p) => jsx("Select", { look: p.look !== "input" ? q(str(p.look)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, icon: str(p.icon) ? q(str(p.icon)) : undefined, placeholder: str(p.placeholder) ? q(str(p.placeholder)) : undefined, value: "{role}", onChange: "{(e) => setRole(e.target.value)}", options: p.descriptions === false ? '{[\n    { value: "viewer", label: "Viewer", icon: "eye" },\n    { value: "editor", label: "Editor", icon: "edit" },\n    { value: "admin", label: "Admin", icon: "settings" },\n  ]}' : '{[\n    { value: "viewer", label: "Viewer", icon: "eye", description: "Can read" },\n    { value: "editor", label: "Editor", icon: "edit", description: "Can read and write" },\n    { value: "admin", label: "Admin", icon: "settings", description: "Full access" },\n  ]}' }),
    cssBlocks: ["Select"], related: ["input", "dropdown"],
  },
  {
    slug: "checkbox", name: "Checkbox", group: "Inputs", description: "Custom-styled checkbox with label, description and an indeterminate state.",
    usage: ["Use size lg with strikeWhenChecked for things to get done: a checklist, a packing list. The description is not struck, and neither is an indeterminate checkbox.", "strikeWhenChecked follows the box itself, so it works controlled and uncontrolled."],
    controls: { label: { type: "text", default: "Email notifications" }, description: { type: "text", default: "Get a digest every morning." }, defaultChecked: { type: "boolean", default: true, doc: "Initial state when uncontrolled." }, size: { type: "select", options: SIZES, default: "md" }, strikeWhenChecked: { type: "boolean", doc: "Strikes the label through and mutes it while checked." }, indeterminate: { type: "boolean" }, disabled: { type: "boolean" } },
    states: [{ name: "Unchecked", props: {} }, { name: "Checked", props: { defaultChecked: true } }, { name: "With label", props: { label: "Email notifications", defaultChecked: true } }, { name: "With description", props: { label: "Email notifications", description: "Get a digest every morning." } }, { name: "Indeterminate", props: { label: "Select all", indeterminate: true } }, { name: "Small", props: { size: "sm" } }, { name: "Checklist item", props: { size: "lg", strikeWhenChecked: true, defaultChecked: true, label: "Wipe down the grinder", description: "Before closing." } }],
    extraProps: [{"name": "name", "type": "string"}, {"name": "checked / defaultChecked", "type": "boolean"}, {"name": "onChange", "type": "(e: ChangeEvent<HTMLInputElement>) => void"}, {"name": "value", "type": "string"}, {"name": "…", "type": "Plus every native attribute of the underlying element (id, name, onChange, aria-*, data-*)."}],
    render: (p) => <Checkbox key={String(p.defaultChecked)} label={str(p.label) || undefined} description={str(p.description) || undefined} size={opt(p.size, "md")} strikeWhenChecked={bool(p.strikeWhenChecked)} indeterminate={bool(p.indeterminate)} disabled={bool(p.disabled)} defaultChecked={bool(p.defaultChecked)} aria-label={str(p.label) ? undefined : "Checkbox"} />,
    cssBlocks: ["Checkbox"], related: ["radio", "switch", "choice"],
  },
  {
    slug: "radio", name: "Radio", group: "Inputs", description: "Single choice within a name group, with label and description.",
    controls: { size: { type: "select", options: ["sm", "md"], default: "md" }, disabled: { type: "boolean" } },
    extraProps: [{"name": "name", "type": "string", "description": "Radios with the same name form one group."}, {"name": "value", "type": "string"}, {"name": "label", "type": "ReactNode"}, {"name": "description", "type": "ReactNode"}, {"name": "checked / defaultChecked", "type": "boolean"}, {"name": "onChange", "type": "(e: ChangeEvent<HTMLInputElement>) => void"}, {"name": "…", "type": "Plus every native attribute of the underlying element (id, name, onChange, aria-*, data-*)."}],
    render: (p) => <div className="stack stack--tight"><Radio name="pg-plan" label="Free" description="For trying things out." size={opt(p.size, "md")} defaultChecked disabled={bool(p.disabled)} /><Radio name="pg-plan" label="Pro" description="For teams that ship." size={opt(p.size, "md")} disabled={bool(p.disabled)} /></div>,
    code: (p) => `<Radio name="plan" label="Free" description="For trying things out."${p.size === "sm" ? ' size="sm"' : ""} defaultChecked />\n<Radio name="plan" label="Pro" description="For teams that ship."${p.size === "sm" ? ' size="sm"' : ""} />`,
    cssBlocks: ["Radio"], related: ["checkbox", "choice"],
  },
  {
    slug: "switch", name: "Switch", group: "Inputs", description: "On/off toggle on a hidden checkbox.",
    controls: { label: { type: "text" }, description: { type: "text" }, defaultChecked: { type: "boolean", doc: "Initial state when uncontrolled." }, size: { type: "select", options: ["sm", "md"], default: "md" }, labelFirst: { type: "boolean" }, disabled: { type: "boolean" } },
    states: [{ name: "Off", props: {} }, { name: "On", props: { defaultChecked: true } }, { name: "With label", props: { label: "Auto-save", defaultChecked: true } }, { name: "With description", props: { label: "Auto-save", description: "Save the brew log after every change." } }, { name: "Label first", props: { label: "Auto-save", labelFirst: true } }, { name: "Small", props: { size: "sm" } }],
    extraProps: [{"name": "name", "type": "string"}, {"name": "checked / defaultChecked", "type": "boolean"}, {"name": "onChange", "type": "(e: ChangeEvent<HTMLInputElement>) => void"}, {"name": "…", "type": "Plus every native attribute of the underlying element (id, name, onChange, aria-*, data-*)."}],
    render: (p) => <Switch key={String(p.defaultChecked)} label={str(p.label) || undefined} description={str(p.description) || undefined} size={opt(p.size, "md")} labelFirst={bool(p.labelFirst)} disabled={bool(p.disabled)} defaultChecked={bool(p.defaultChecked)} aria-label={str(p.label) ? undefined : "Switch"} />,
    cssBlocks: ["Switch"], related: ["checkbox"],
  },
  {
    slug: "choice", name: "Choice", group: "Inputs", description: "A selectable card or tag: the whole surface is the label for a checkbox or radio.",
    controls: { title: { type: "text", default: "Daily backups" }, description: { type: "text", default: "Restore any version from the last 30 days." }, type: { type: "select", options: ["checkbox", "radio"], default: "checkbox" }, variant: { type: "select", options: ["default", "surface", "plain"], default: "default" }, icon: { type: "select", options: ["", ...ICONS], default: "" }, trailing: { type: "text", default: "$5/mo" }, hideControl: { type: "boolean" }, inline: { type: "boolean" }, defaultChecked: { type: "boolean", default: true }, disabled: { type: "boolean" } },
    states: [{ name: "Card", props: {} }, { name: "Surface radio", props: { type: "radio", variant: "surface" } }, { name: "No control", props: { hideControl: true, trailing: "" } }, { name: "Inline tag", props: { inline: true, description: "", trailing: "" } }, { name: "Plain list", props: { variant: "plain", trailing: "", description: "" } }],
    extraProps: [{"name": "name", "type": "string", "description": "Radios with the same name form one group."}, {"name": "value", "type": "string"}, {"name": "checked / defaultChecked", "type": "boolean"}, {"name": "onChange", "type": "(e: ChangeEvent<HTMLInputElement>) => void"}, {"name": "…", "type": "Plus every native attribute of the underlying element (id, name, onChange, aria-*, data-*)."}],
    render: (p) => <Choice type={opt(p.type, "checkbox")} variant={opt(p.variant, "default")} title={str(p.title)} description={str(p.description) || undefined} icon={opt(p.icon, undefined) as never} trailing={str(p.trailing) || undefined} hideControl={bool(p.hideControl)} inline={bool(p.inline)} disabled={bool(p.disabled)} defaultChecked={bool(p.defaultChecked)} key={String(p.defaultChecked)} name="pg-choice" value="a" />,
    code: (p) => jsx("Choice", { type: p.type !== "checkbox" ? q(str(p.type)) : undefined, name: q("addons"), value: q("backups"), title: q(str(p.title)), description: str(p.description) ? q(str(p.description)) : undefined, variant: p.variant !== "default" ? q(str(p.variant)) : undefined, icon: str(p.icon) ? q(str(p.icon)) : undefined, trailing: str(p.trailing) ? q(str(p.trailing)) : undefined, hideControl: bool(p.hideControl), inline: bool(p.inline), defaultChecked: bool(p.defaultChecked), disabled: bool(p.disabled) }),
    cssBlocks: ["Choice (selectable card or tag)"], related: ["checkbox", "radio", "segmented"],
  },
  {
    slug: "slider", name: "Slider", group: "Inputs", description: "Pill track with a round handle. Ticks, detents, dots, tooltip, custom steps, range and gradients.",
    controls: { size: { type: "select", options: ["md", "sm"], default: "md" }, min: { type: "number", default: 0 }, max: { type: "number", default: 100 }, step: { type: "number", default: 1 }, ticks: { type: "boolean" }, tickLabels: { type: "boolean" }, dots: { type: "boolean" }, tooltip: { type: "select", options: ["", "true", "always"], default: "" }, range: { type: "boolean", doc: "Two handles" }, disabled: { type: "boolean" } },
    states: [{ name: "Basic", props: {} }, { name: "Ticks", props: { step: 10, ticks: true, tickLabels: true } }, { name: "Dots + tooltip", props: { step: 10, dots: true, tooltip: "always" } }, { name: "Range", props: { range: true, tooltip: "true" } }, { name: "Small", props: { size: "sm" } }],
    extraProps: [{"name": "value / defaultValue", "type": "number | [number, number]", "description": "A pair makes it a range with two handles."}, {"name": "onChange", "type": "(value) => void", "description": "Same shape as value."}, {"name": "steps", "type": "number[]", "description": "Only these values can be selected, e.g. [0, 2, 4, 8, 16]. Overrides step."}, {"name": "detents", "type": "number[]", "description": "Values the handle snaps to when close."}, {"name": "formatValue", "type": "(v: number) => string", "description": "Tooltip and tick labels."}, {"name": "fill", "type": "string", "description": "CSS color or gradient for the filled part; \"none\" hides it."}, {"name": "background", "type": "string", "description": "CSS color or gradient for the whole track."}, {"name": "aria-label", "type": "string"}],
    code: (p) => jsx("Slider", { value: bool(p.range) ? "{range}" : "{value}", onChange: bool(p.range) ? "{setRange}" : "{setValue}", size: p.size === "sm" ? q("sm") : undefined, min: num(p.min, 0) !== 0 ? `{${num(p.min, 0)}}` : undefined, max: num(p.max, 100) !== 100 ? `{${num(p.max, 100)}}` : undefined, step: num(p.step, 1) !== 1 ? `{${num(p.step, 1)}}` : undefined, ticks: bool(p.ticks), tickLabels: bool(p.tickLabels), dots: bool(p.dots), tooltip: p.tooltip === "always" ? q("always") : p.tooltip === "true" ? true : undefined, disabled: bool(p.disabled), "aria-label": q("Value") }),
    render: (p) => <Slider key={String(p.range)} size={opt(p.size, "md")} min={num(p.min, 0)} max={num(p.max, 100)} step={num(p.step, 1)} ticks={bool(p.ticks)} tickLabels={bool(p.tickLabels)} dots={bool(p.dots)} tooltip={p.tooltip === "always" ? "always" : p.tooltip === "true"} disabled={bool(p.disabled)} defaultValue={bool(p.range) ? ([20, 70] as never) : (40 as never)} aria-label="Value" />,
    cssBlocks: ["Slider"], related: ["color-picker"],
  },
  {
    slug: "color-picker", name: "ColorPicker", group: "Inputs", description: "Popover with a color preview and H, S, L and alpha sliders with typed inputs.",
    controls: { label: { type: "text" }, noAlpha: { type: "boolean" }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, disabled: { type: "boolean" } },
    extraProps: [{"name": "value / defaultValue", "type": "{ h, s, l, a }", "description": "Hue 0–360, the rest 0–100."}, {"name": "onChange", "type": "(value: HSLA, css: string) => void", "description": "The object and a ready hsl() string."}, {"name": "align", "type": "\"left\" | \"right\""}],
    render: (p) => <ColorPicker defaultValue={{ h: 226, s: 100, l: 59, a: 100 }} label={str(p.label) || undefined} noAlpha={bool(p.noAlpha)} size={opt(p.size, "md")} disabled={bool(p.disabled)} />,
    cssBlocks: ["Color picker"], related: ["slider", "swatch"],
  },
  {
    slug: "autocomplete", name: "Autocomplete", group: "Inputs", description: "Text input with a suggestion list from a fixed list or an async source. Picks one option, or with freeText takes any text.",
    usage: ["freeText makes the options suggestions only: a supplier, a street, a tag that may be new. Enter or leaving the field accepts the text as { value: text, label: text }, trimmed, or as the option when it is exactly the label of a listed one.", "With freeText nothing is highlighted until an arrow key is pressed, so Enter submits the form as in a plain input. On a highlighted suggestion Enter picks it and doesn't submit. Escape closes the list and keeps the text.", "name submits the visible text."],
    controls: { placeholder: { type: "text", default: "Pick a person" }, openOnFocus: { type: "boolean", default: true }, allowCreate: { type: "boolean" }, freeText: { type: "boolean", doc: "Take any text; options are only suggestions. allowCreate then has no effect." }, icon: { type: "select", options: ["", ...ICONS], default: "" } },
    states: [{ name: "Pick one", props: {} }, { name: "Free text", props: { freeText: true, placeholder: "Anyone's name" } }],
    render: (p) => <Autocomplete options={people} placeholder={str(p.placeholder)} openOnFocus={bool(p.openOnFocus)} allowCreate={bool(p.allowCreate)} freeText={bool(p.freeText)} icon={opt(p.icon, undefined) as never} />,
    code: (p) => `const people: Option[] = [{ value: "ada", label: "Ada Lovelace", icon: "user" }, …];\n\n` + jsx("Autocomplete", { options: "{people}", value: "{person}", onChange: "{setPerson}", placeholder: q(str(p.placeholder)), openOnFocus: bool(p.openOnFocus), allowCreate: bool(p.allowCreate), freeText: bool(p.freeText), icon: str(p.icon) ? q(str(p.icon)) : undefined }),
    extraProps: [{ name: "onChange", type: "(option: Option | null) => void", description: "The picked option, or null when cleared. With freeText also { value: text, label: text }." }, { name: "loadOptions", type: "(query: string) => Promise<Option[]>", description: "Async source instead of options." }, { name: "onCreate", type: "(query: string) => void", description: "Called for the Create row; without it the typed text becomes the value." }],
    cssBlocks: ["Autocomplete"], related: ["token-input", "select"],
  },
  {
    slug: "token-input", name: "TokenInput", group: "Inputs", description: "Collects several options as tokens, with menus per token, create, and drag sorting.",
    controls: { placeholder: { type: "text", default: "Add a person…" }, tokenVariant: { type: "select", options: ["badge", "default", "outline"], default: "badge" }, allowCreate: { type: "boolean" }, sortable: { type: "boolean" } },
    render: (p) => <TokenInput options={people} defaultValue={[people[0], people[1]]} placeholder={str(p.placeholder)} openOnFocus tokenVariant={opt(p.tokenVariant, "badge")} allowCreate={bool(p.allowCreate)} sortable={bool(p.sortable)} />,
    code: (p) => `// Options are plain objects; the label is what is matched and shown.\nconst people: Option[] = [\n  { value: "ada", label: "Ada Lovelace", icon: "user", description: "Head of Brewing" },\n  { value: "grace", label: "Grace Hopper", icon: "user" },\n];\n// The value is an array of the same objects, plus optional meta set by token menus.\nconst [items, setItems] = useState<TokenItem[]>([\n  { value: "ada", label: "Ada Lovelace", meta: { required: true } },\n]);\n\n` + jsx("TokenInput", { options: "{people}", value: "{items}", onChange: "{setItems}", placeholder: q(str(p.placeholder)), openOnFocus: true, tokenVariant: p.tokenVariant === "outline" ? q("outline") : undefined, allowCreate: bool(p.allowCreate), sortable: bool(p.sortable), tokenMenu: '{(item, { update, remove }) => (\n    <ListItem label={item.meta?.required ? "Make optional" : "Make required"} onClick={() => update({ required: !item.meta?.required })} />\n  )}' }),
    extraProps: [
      { name: "options", type: "Option[]", description: "{ value: string; label: string; description?; icon?; disabled? }. Filtered by label as the user types." },
      { name: "loadOptions", type: "(query: string) => Promise<Option[]>", description: "Async source instead of options; results replace the list." },
      { name: "value / defaultValue", type: "TokenItem[]", description: "Selected items: Option plus optional meta ({ required: true } shows a small required note). Controlled with value + onChange, or uncontrolled with defaultValue." },
      { name: "onChange", type: "(items: TokenItem[]) => void", description: "Every selected item, in order, after add, remove, create, menu update or drag." },
      { name: "onCreate", type: "(query: string) => TokenItem | void", description: "Return the item to add for a created value; without it { value: query, label: query } is added." },
      { name: "tokenMenu", type: "(item, { update, remove }) => ReactNode", description: "List items for the chevron menu on each token; update merges into item.meta." },
      { name: "renderToken", type: "(item, { remove, update, dragProps, dragging }) => ReactNode", description: "Full control over a token's markup." },
    ],
    cssBlocks: ["Autocomplete", "Token"], related: ["autocomplete", "token"],
  },
  {
    slug: "token", name: "Token", group: "Inputs", description: "A chip for a selected item with remove and options slots.",
    controls: { label: { type: "text", default: "Name" }, meta: { type: "text", default: "required" }, variant: { type: "select", options: ["badge", "default", "outline"], default: "badge" }, size: { type: "select", options: ["sm", "md"], default: "md" }, icon: { type: "select", options: ["", ...ICONS], default: "", doc: "One or several icons before the label." }, icons: { type: "boolean", doc: "Several state icons before the label." }, removable: { type: "boolean", default: true }, menu: { type: "boolean", doc: "List items for a dropdown; the whole token opens it." } },
    render: (p) => <Token label={str(p.label)} meta={str(p.meta) || undefined} variant={opt(p.variant, "badge")} size={opt(p.size, "md")} icon={bool(p.icons) ? ["star", "eyeOff", "checkCheck"] : (opt(p.icon, undefined) as never)} onRemove={bool(p.removable) ? () => {} : undefined} menu={bool(p.menu) ? <ListItem label="Make optional" /> : undefined} />,
    code: (p) => jsx("Token", { label: q(str(p.label)), meta: str(p.meta) ? q(str(p.meta)) : undefined, variant: p.variant !== "badge" ? q(str(p.variant)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, icon: bool(p.icons) ? '{["star", "eyeOff", "checkCheck"]}' : str(p.icon) ? q(str(p.icon)) : undefined, onRemove: bool(p.removable) ? "{() => remove(item)}" : undefined, menu: bool(p.menu) ? '{<ListItem label="Make optional" onClick={() => update(item)} />}' : undefined }),
    extraProps: [{ name: "onRemove", type: "() => void", description: "Shows the X button; called when it is clicked." }, { name: "removeLabel", type: "string", default: "Remove", description: "Accessible name of the X button, e.g. \"Remove Ada\"." }],
    cssBlocks: ["Token"], related: ["badge", "token-input"],
  },
  {
    slug: "drop-zone", name: "DropZone", group: "Inputs", description: "Drop files on a dashed area, or wrap any element to make it the target.",
    controls: { title: { type: "text", default: "Drop files here" }, description: { type: "text", default: "or click to browse" }, accept: { type: "text" }, wrap: { type: "boolean", doc: "Wrap a card instead of the standalone area." }, disabled: { type: "boolean" } },
    extraProps: [{"name": "onFiles", "type": "(files: File[]) => void", "description": "Dropped or picked files, filtered by accept."}, {"name": "multiple", "type": "boolean", "description": "Default true."}, {"name": "children", "type": "ReactNode | ({ dragging, open }) => ReactNode", "description": "Wrap an element to make it the target; a function also gets open() for the file picker."}],
    render: (p) => bool(p.wrap) ? <DropZone onFiles={() => {}} accept={str(p.accept) || undefined} disabled={bool(p.disabled)}>{({ open }) => <Card title="Cover image" description="Drop an image here." trailing={<Button size="sm" icon="image" onClick={open}>Choose</Button>} />}</DropZone> : <DropZone onFiles={() => {}} title={str(p.title)} description={str(p.description)} accept={str(p.accept) || undefined} disabled={bool(p.disabled)} />,
    code: (p) => bool(p.wrap) ? `<DropZone onFiles={handleFiles}>\n  {({ open }) => <Card title="Cover image" trailing={<Button onClick={open}>Choose</Button>} />}\n</DropZone>` : `<DropZone onFiles={handleFiles} title="${str(p.title)}" description="${str(p.description)}"${p.accept ? ` accept="${str(p.accept)}"` : ""} />`,
    cssBlocks: ["Drop zone"], related: ["attachment", "composer"],
  },
  /* ---------------- Navigation ---------------- */
  {
    slug: "tabs", name: "Tabs", group: "Navigation", description: "Horizontal tabs with an underline. Each tab wraps a ghost button, so other buttons in the row keep their look. Tabs that don't fit scroll sideways inside the row.",
    controls: { block: { type: "boolean" }, size: { type: "select", options: SIZES, default: "md" }, trailing: { type: "boolean", doc: "Content at the end of the row." } },
    extraProps: [{"name": "items", "type": "{ value, label, icon?, trailing?, disabled? }[]"}, {"name": "value / defaultValue", "type": "string"}, {"name": "onChange", "type": "(value: string) => void"}, {"name": "trailing", "type": "ReactNode", "description": "Content at the end of the row."}, {"name": "children", "type": "ReactNode", "description": "Extra elements inline after the tabs, keeping their own look."}],
    render: (p) => <Tabs block={bool(p.block)} size={opt(p.size, "md")} items={[{ value: "all", label: "All", trailing: <Badge>24</Badge> }, { value: "open", label: "Open", icon: "check" }, { value: "archived", label: "Archived" }]} trailing={bool(p.trailing) ? <Input size="sm" icon="search" placeholder="Search…" /> : undefined} />,
    code: (p) => jsx("Tabs", { value: "{tab}", onChange: "{setTab}", block: bool(p.block), size: p.size !== "md" ? q(str(p.size)) : undefined, items: '{[\n    { value: "all", label: "All", trailing: <Badge>24</Badge> },\n    { value: "open", label: "Open", icon: "check" },\n    { value: "archived", label: "Archived" },\n  ]}', trailing: bool(p.trailing) ? '{<Input size="sm" icon="search" placeholder="Search…" />}' : undefined }),
    cssBlocks: ["Tabs"], related: ["segmented"],
  },
  {
    slug: "segmented", name: "Segmented", group: "Navigation", description: "Segmented selector: ghost options, the active one raised.",
    controls: { size: { type: "select", options: CONTROL_SIZES, default: "md" }, block: { type: "boolean" } },
    extraProps: [{"name": "items", "type": "{ value, label?, icon?, title?, trailing?, disabled? }[]", "description": "Omit label for an icon-only option and pass title."}, {"name": "value / defaultValue", "type": "string"}, {"name": "onChange", "type": "(value: string) => void"}],
    render: (p) => <Segmented size={opt(p.size, "md")} block={bool(p.block)} items={[{ value: "list", label: "List" }, { value: "board", label: "Board" }, { value: "calendar", label: "Calendar" }]} />,
    code: (p) => jsx("Segmented", { value: "{view}", onChange: "{setView}", size: p.size !== "md" ? q(str(p.size)) : undefined, block: bool(p.block), items: '{[\n    { value: "list", label: "List" },\n    { value: "board", label: "Board" },\n    { value: "calendar", label: "Calendar" },\n  ]}' }),
    cssBlocks: ["Segmented control"], related: ["tabs", "choice"],
  },
  {
    slug: "list", name: "List", group: "Navigation", description: "Vertical list of ghost-button items with sections, dividers and nested trees. Also the body of every menu.",
    controls: { size: { type: "select", options: SIZES, default: "sm", doc: "Size of every item. Menus inside inherit it." }, bordered: { type: "boolean", default: true }, tree: { type: "boolean", doc: "Show nested items." }, navigable: { type: "boolean", doc: "One Tab stop for the list: arrows, Home/End and typeahead move between items. Off by default; menus and listboxes handle their own keys." } },
    extraProps: [{"name": "role", "type": "\"list\" | \"menu\" | \"listbox\""}, {"name": "ListItem", "type": "{ icon?, leading?, label, description?, trailing?, trailingIcon?, selected?, color?, danger?, href?, children?, collapsible?, defaultExpanded?, onClick? }", "description": "color=\"primary\" | \"danger\" accents the item; danger is an alias for color=\"danger\". Children make a nested tree; collapsible adds a chevron."}, {"name": "ListSection", "type": "{ title?, children }", "description": "Groups items; consecutive sections get a divider."}, {"name": "ListDivider / ListHeading", "type": "", "description": "Manual divider and heading."}],
    render: (p) => <List size={opt(p.size, "sm")} bordered={bool(p.bordered)} navigable={bool(p.navigable)}><ListSection title="Workspace"><ListItem icon="user" label="Profile" trailing={<Kbd keys={["⌘", "P"]} />} /><ListItem icon="settings" label="Settings" description="Preferences and team" selected />{bool(p.tree) ? <ListItem icon="copy" label="Projects" collapsible><ListItem label="Brew guides" /><ListItem label="Roasting" /></ListItem> : <ListItem icon="copy" label="Duplicate" />}</ListSection><ListSection><ListItem icon="send" label="Send now" color="primary" /><ListItem icon="trash" label="Delete workspace" danger /></ListSection></List>,
    code: (p) => `<List${p.size !== "sm" ? ` size="${str(p.size)}"` : ""}${p.bordered ? " bordered" : ""}${p.navigable ? " navigable" : ""}>\n  <ListSection title="Workspace">\n    <ListItem icon="user" label="Profile" trailing={<Kbd keys={["⌘", "P"]} />} />\n    <ListItem icon="settings" label="Settings" description="Preferences and team" selected />\n${p.tree ? '    <ListItem icon="copy" label="Projects" collapsible>\n      <ListItem label="Brew guides" />\n    </ListItem>\n' : ""}  </ListSection>\n  <ListSection>\n    <ListItem icon="send" label="Send now" color="primary" />\n    <ListItem icon="trash" label="Delete workspace" danger />\n  </ListSection>\n</List>`,
    cssBlocks: ["List (also used as dropdown menu)"], related: ["dropdown", "context-menu"],
  },
  {
    slug: "dropdown", name: "Dropdown", group: "Navigation", description: "Trigger button plus a List as a menu, anchored with CSS anchor positioning. Nest with SubMenu.",
    usage: ["Nest a SubMenu (a Dropdown with a ListItem trigger and side=\"right\") inside the menu for a second level; it opens beside its item and flips when there is no room.", "Pass your own trigger to open the menu from a Token, a row or any button."],
    controls: { label: { type: "text", default: "Actions" }, variant: { type: "select", options: VARIANTS, default: "default" }, color: { type: "select", options: COLORS, default: "default" }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, icon: { type: "select", options: ["", ...ICONS], default: "" }, hideChevron: { type: "boolean" }, align: { type: "select", options: ["left", "right"], default: "left" }, nested: { type: "boolean", doc: "Include a SubMenu: a Dropdown inside the menu that opens beside its item." } },
    extraProps: [{"name": "trigger", "type": "(props, open) => ReactNode", "description": "Render your own trigger with the props spread onto it."}, {"name": "triggerRef", "type": "Ref<HTMLButtonElement>", "description": "Points at the trigger button, the built-in one or your own, e.g. to return focus to it."}, {"name": "menuSize", "type": "\"sm\" | \"md\" | \"lg\"", "default": "\"sm\"", "description": "Size of the menu items (size sizes the trigger). Submenus inherit it."}, {"name": "menuClassName", "type": "string", "description": "Class on the portaled menu. className only styles the trigger wrapper."}, {"name": "side", "type": "\"bottom\" | \"top\" | \"right\"", "description": "Right opens beside the trigger, for nested menus."}, {"name": "openOnHover", "type": "boolean"}, {"name": "triggerLabel", "type": "string", "description": "Accessible label for icon-only triggers."}, {"name": "children", "type": "ReactNode", "description": "ListItem, ListSection, ListDivider, SubMenu."}, {"name": "SubMenu", "type": "{ label, icon?, description?, disabled?, children }", "description": "A Dropdown triggered by a list item, opening beside it."}],
    states: [{ name: "Default", props: {} }, { name: "Nested menu", props: { nested: true }, description: "\"Move to\" opens a submenu beside the item." }, { name: "Icon only", props: { label: "", icon: "more", hideChevron: true, variant: "ghost" } }, { name: "Split button", props: { split: true, label: "", icon: "chevronDown", hideChevron: true, variant: "fill", color: "primary", align: "right" }, description: "A main action with a chevron for the alternatives, joined in a ButtonGroup." }, { name: "Focus the trigger", props: { focusTrigger: true }, description: "Remove a filter: its button is gone, so triggerRef moves focus to the menu's trigger." }],
    render: (p) => p.focusTrigger ? <DropdownFocusDemo /> : p.split ? <ButtonGroup><Button variant={opt(p.variant, "default")} color={opt(p.color, "default")} size={opt(p.size, "md")}>Save</Button><Dropdown variant={opt(p.variant, "default")} color={opt(p.color, "default")} size={opt(p.size, "md")} icon="chevronDown" hideChevron align={opt(p.align, "right")} triggerLabel="More save options"><ListItem icon="check" label="Save and close" /><ListItem icon="copy" label="Save as copy" /><ListItem icon="file" label="Save as template" /></Dropdown></ButtonGroup> : <Dropdown label={str(p.label) || undefined} variant={opt(p.variant, "default")} color={opt(p.color, "default")} size={opt(p.size, "md")} icon={opt(p.icon, undefined) as never} hideChevron={bool(p.hideChevron)} align={opt(p.align, "left")} triggerLabel="Menu">{menu}{bool(p.nested) && <SubMenu icon="arrowRight" label="Move to"><ListItem label="Inbox" /><ListItem label="Archive" /></SubMenu>}</Dropdown>,
    code: (p) => p.focusTrigger ? `const trigger = useRef<HTMLButtonElement>(null);\n\n<Button trailingIcon="x" onClick={() => { remove(filter); trigger.current?.focus(); }}>Open</Button>\n<Dropdown label="Add filter" triggerRef={trigger}>\n  <ListItem label="Overdue" onClick={() => add("overdue")} />\n</Dropdown>` : p.split ? `<ButtonGroup>\n  <Button variant="fill" color="primary" onClick={save}>Save</Button>\n  <Dropdown variant="fill" color="primary" icon="chevronDown" hideChevron align="right" triggerLabel="More save options">\n    <ListItem icon="check" label="Save and close" onClick={saveAndClose} />\n    <ListItem icon="copy" label="Save as copy" />\n    <ListItem icon="file" label="Save as template" />\n  </Dropdown>\n</ButtonGroup>` : jsx("Dropdown", { label: q(str(p.label)), variant: p.variant !== "default" ? q(str(p.variant)) : undefined, color: p.color !== "default" ? q(str(p.color)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, icon: str(p.icon) ? q(str(p.icon)) : undefined, hideChevron: bool(p.hideChevron), align: p.align === "right" ? q("right") : undefined }, ['<ListItem icon="copy" label="Duplicate" trailing={<Kbd keys={["⌘", "D"]} />} onClick={duplicate} />', '<ListItem icon="edit" label="Rename" />', '<ListDivider />', '<ListItem icon="trash" label="Delete" danger />', ...(bool(p.nested) ? ['<SubMenu icon="arrowRight" label="Move to">\n  <ListItem label="Inbox" />\n  <ListItem label="Archive" />\n</SubMenu>'] : [])]),
    cssBlocks: ["Dropdown", "Submenu"], related: ["list", "context-menu", "select"],
  },
  {
    slug: "context-menu", name: "ContextMenu", group: "Navigation", description: "Opens a menu at the pointer on right-click, anchored to the click point.",
    controls: {},
    extraProps: [{"name": "menu", "type": "ReactNode | (close) => ReactNode", "description": "List items for the menu; a function also gets close()."}, {"name": "children", "type": "ReactNode | ({ onContextMenu }) => ReactNode", "description": "The target. A function lets you put the handler on your own element, e.g. a table cell."}, {"name": "disabled", "type": "boolean"}],
    render: () => <ContextMenu menu={menu}><Card variant="surface" title="Right-click this card" description="The menu opens at the pointer and flips to stay on screen." /></ContextMenu>,
    code: () => `<ContextMenu menu={<><ListItem icon="copy" label="Duplicate" /><ListDivider /><ListItem icon="trash" label="Delete" danger /></>}>\n  <Card title="Right-click this card" />\n</ContextMenu>`,
    cssBlocks: ["Context menu"], related: ["dropdown", "list"],
  },
  {
    slug: "collapsible", name: "Collapsible", group: "Navigation", description: "Expand and collapse content with an animated reveal. Inline row or bordered panel.",
    controls: { title: { type: "text", default: "Advanced options" }, description: { type: "text", default: "Click the row to expand" }, variant: { type: "select", options: ["inline", "panel"], default: "inline" }, icon: { type: "select", options: ["", ...ICONS], default: "" }, defaultOpen: { type: "boolean" } },
    extraProps: [{"name": "open / onOpenChange", "type": "boolean / (open) => void", "description": "Controlled mode."}, {"name": "value", "type": "string", "description": "Identifies the item inside a CollapsibleGroup."}, {"name": "trigger", "type": "({ open, toggle, triggerProps }) => ReactNode", "description": "Custom trigger; spread triggerProps on the element that toggles."}, {"name": "children", "type": "ReactNode"}],
    render: (p) => <Collapsible key={`${p.variant}-${p.defaultOpen}`} title={str(p.title)} description={str(p.description) || undefined} variant={opt(p.variant, "inline")} icon={opt(p.icon, undefined) as never} defaultOpen={bool(p.defaultOpen)}><Text tone="muted" relaxed>Content slides open below the trigger. Any elements can go here.</Text></Collapsible>,
    code: (p) => `<Collapsible title="${str(p.title)}"${p.description ? ` description="${str(p.description)}"` : ""}${p.variant === "panel" ? ' variant="panel"' : ""}${p.icon ? ` icon="${str(p.icon)}"` : ""}${p.defaultOpen ? " defaultOpen" : ""}>\n  <p>Content</p>\n</Collapsible>`,
    cssBlocks: ["Collapsible", "Collapsible group (accordion)"], related: ["collapsible-group", "task-list"],
  },
  {
    slug: "collapsible-group", name: "CollapsibleGroup", group: "Navigation", description: "Accordion: only one child Collapsible open at a time.",
    controls: { layout: { type: "select", options: ["list", "stack"], default: "list" }, allowNone: { type: "boolean", default: true } },
    extraProps: [{"name": "value / defaultValue", "type": "string | null", "description": "The open item's value."}, {"name": "onChange", "type": "(value: string | null) => void"}, {"name": "children", "type": "ReactNode", "description": "Collapsible elements, each with a value."}],
    render: (p) => <CollapsibleGroup key={str(p.layout)} layout={opt(p.layout, "list")} allowNone={bool(p.allowNone)} defaultValue="billing"><Collapsible value="account" title="Account" description="Name and email" variant={p.layout === "stack" ? "panel" : "inline"}><Text tone="muted" relaxed>Account settings.</Text></Collapsible><Collapsible value="billing" title="Billing" description="Plan and invoices" variant={p.layout === "stack" ? "panel" : "inline"}><Text tone="muted" relaxed>Billing settings.</Text></Collapsible></CollapsibleGroup>,
    code: (p) => `<CollapsibleGroup${p.layout === "stack" ? ' layout="stack"' : ""}${p.allowNone ? "" : " allowNone={false}"} defaultValue="billing">\n  <Collapsible value="account" title="Account">…</Collapsible>\n  <Collapsible value="billing" title="Billing">…</Collapsible>\n</CollapsibleGroup>`,
    cssBlocks: ["Collapsible group (accordion)"], related: ["collapsible"],
  },
  {
    slug: "tree", name: "Tree", group: "Navigation", description: "Files and folders with real tree semantics: one tab stop, arrows to move, Right and Left to open and close.",
    usage: ["Pass the structure as data; each node can have an icon, trailing content and children.", "Clicking a row selects it and toggles it when it has children.", "For a short nested nav that never needs keyboard tree behavior, nested ListItems are lighter."],
    controls: { size: { type: "select", options: ["sm", "md", "lg"], default: "sm" }, selection: { type: "boolean", default: true, doc: "Start with a file selected." } },
    extraProps: [{ name: "items", type: "TreeNode[]", description: "{ id, label, icon?, trailing?, children?, disabled? }" }, { name: "selected / defaultSelected / onSelect", type: "string | null / (id, node) => void" }, { name: "expanded / defaultExpanded / onExpandedChange", type: "string[] / (ids) => void", description: "Ids of open nodes." }, { name: "aria-label", type: "string" }],
    render: (p) => <div style={{ width: 260 }}><Tree key={String(bool(p.selection))} size={p.size as "sm" | "md" | "lg"} aria-label="Files" items={files} defaultExpanded={["src", "components"]} defaultSelected={bool(p.selection) ? "tree" : null} /></div>,
    code: (p) => `<Tree${p.size !== "sm" ? `\n  size="${p.size}"` : ""}\n  aria-label="Files"\n  items={[\n    { id: "src", label: "src", icon: "folder", children: [\n      { id: "tree", label: "Tree.tsx", icon: "fileCode" },\n    ] },\n    { id: "readme", label: "README.md", icon: "fileText", trailing: "M" },\n  ]}\n  defaultExpanded={["src"]}${p.selection ? '\n  defaultSelected="tree"' : ""}\n  onSelect={(id) => open(id)}\n/>`,
    cssBlocks: ["Tree"], related: ["list", "side-nav"],
  },
  /* ---------------- Overlays ---------------- */
  {
    slug: "modal", name: "Modal", group: "Overlays", description: "Native dialog with sizes for alerts, forms, scrolling content, wide layouts and full screen.",
    controls: { title: { type: "text", default: "Invite a teammate" }, description: { type: "text", default: "They will get an email with a link to join." }, size: { type: "select", options: ["sm", "md", "lg", "xl", "full"], default: "md" }, hideClose: { type: "boolean" }, dismissible: { type: "boolean", default: true, doc: "Clicking the backdrop closes it. false blocks only that: Escape and the X still work. To block every way out, use preventClose." } },
    states: [{ name: "Default", props: {} }, { name: "Saving", props: { demo: "saving" }, description: "preventClose for three seconds after Save: Escape, the backdrop and the X do nothing." }, { name: "Opener disappears", props: { demo: "approve" }, description: "Approving removes the button that opened the dialog, so returnFocus moves focus to the heading." }],
    extraProps: [{ name: "closeLabel", type: "string", default: "Close", description: "Accessible name of the X button." }, {"name": "open", "type": "boolean"}, {"name": "onClose", "type": "() => void", "description": "Called on Escape, backdrop click and the close button."}, {"name": "preventClose", "type": "boolean", "default": "false", "description": "While true, Escape, the backdrop, the X and the phone's back gesture do nothing and onClose isn't called, e.g. while saving. open={false} still closes it. dismissible={false} blocks only the backdrop."}, {"name": "returnFocus", "type": "RefObject<HTMLElement | null> | (() => HTMLElement | null)", "description": "Where focus goes after closing if the opener is gone or disabled; otherwise focus returns to the opener. A heading needs tabIndex={-1}. The opener has to disappear in the same update that closes the dialog; with server data: startTransition(() => { setOpen(false); router.refresh(); })."}, {"name": "footer", "type": "ReactNode", "description": "Actions row."}, {"name": "children", "type": "ReactNode", "description": "Body; scrolls inside lg, xl and full sizes."}],
    render: (p) => p.demo === "saving" ? <ModalSavingDemo /> : p.demo === "approve" ? <ModalApproveDemo /> : <ModalDemo p={p} />,
    code: (p) => p.demo === "saving" ? `<Modal open={open} onClose={() => setOpen(false)} preventClose={saving} title="Edit name" footer={<Button variant="fill" color="primary" disabled={saving} focusableWhenDisabled onClick={save}>{saving ? "Saving…" : "Save"}</Button>}>\n  …\n</Modal>` : p.demo === "approve" ? `<h3 ref={heading} tabIndex={-1}>Order 1042</h3>\n{!approved && <Button onClick={() => setOpen(true)}>Approve</Button>}\n<Modal open={open} onClose={() => setOpen(false)} returnFocus={heading} title="Approve this order?" footer={\n  // One update: the opener disappears as the dialog closes.\n  <Button variant="fill" color="primary" onClick={() => { setApproved(true); setOpen(false); }}>Approve</Button>\n} />` : `<Modal open={open} onClose={() => setOpen(false)} title="${str(p.title)}" description="${str(p.description)}"${p.size !== "md" ? ` size="${str(p.size)}"` : ""}${p.hideClose ? " hideClose" : ""}${p.dismissible ? "" : " dismissible={false}"} footer={<Button variant="fill" color="primary">Send invite</Button>}>\n  …\n</Modal>`,
    cssBlocks: ["Modal"], related: ["toast", "tooltip"],
  },
  {
    slug: "tooltip", name: "Tooltip", group: "Overlays", description: "CSS-only tooltip on hover and focus, anchored so scroll containers never clip it.",
    controls: { content: { type: "text", default: "Copy" }, side: { type: "select", options: ["top", "bottom", "left", "right"], default: "top" } },
    extraProps: [{"name": "children", "type": "ReactNode", "description": "The trigger. Shown on hover and keyboard focus."}],
    usage: ["Wrap any focusable element; the content also describes it for screen readers.", "The first tooltip waits a moment; once one is showing, moving to the next trigger opens it at once, so a toolbar of icon buttons only waits once."],
    render: (p) => (
      <Toolbar aria-label="Message actions">
        <Tooltip content={str(p.content)} side={opt(p.side, "top")}><Button variant="ghost" icon="copy" aria-label="Copy" /></Tooltip>
        <Tooltip content="Edit" side={opt(p.side, "top")}><Button variant="ghost" icon="edit" aria-label="Edit" /></Tooltip>
        <Tooltip content="Share" side={opt(p.side, "top")}><Button variant="ghost" icon="share2" aria-label="Share" /></Tooltip>
        <Tooltip content="Delete" side={opt(p.side, "top")}><Button variant="ghost" icon="trash" aria-label="Delete" /></Tooltip>
      </Toolbar>
    ),
    code: (p) => `<Toolbar aria-label="Message actions">\n  <Tooltip content="${str(p.content)}"${p.side !== "top" ? ` side="${str(p.side)}"` : ""}>\n    <Button variant="ghost" icon="copy" aria-label="Copy" />\n  </Tooltip>\n  <Tooltip content="Edit">\n    <Button variant="ghost" icon="edit" aria-label="Edit" />\n  </Tooltip>\n  …\n</Toolbar>`,
    cssBlocks: ["Tooltip"], related: ["hover-card"],
  },
  {
    slug: "hover-card", name: "HoverCard", group: "Overlays", description: "A floating panel that opens after a short hover and stays while the pointer is over it.",
    controls: { side: { type: "select", options: ["top", "bottom"], default: "top" }, align: { type: "select", options: ["start", "center", "end"], default: "center" } },
    extraProps: [{"name": "content", "type": "ReactNode", "description": "Panel content."}, {"name": "children", "type": "ReactNode", "description": "The trigger, usually a link."}, {"name": "anchor", "type": "string", "description": "Anchor the panel to another element's anchor-name, e.g. a Table row from rowAnchors. With side=\"bottom\" align=\"end\" (position-area: block-end span-inline-start) the panel aligns to the row's right edge and opens below it."}, {"name": "open", "type": "boolean", "description": "Controlled visibility from a parent's hover logic; the trigger's own hover is ignored."}, {"name": "width", "type": "number | string", "description": "Panel width; defaults to --hover-card-width."}, {"name": "panelClassName", "type": "string", "description": "Class on the portaled panel. className only styles the trigger wrapper."}],
    render: (p) => <Text as="div">Written by <HoverCard side={opt(p.side, "top")} align={opt(p.align, "center")} content={<div className="row"><TextPair leading={<Avatar name="Ada Lovelace" presence="online" />} title="Ada Lovelace" description="Head of Brewing" className="grow" /><Button size="sm" variant="ghost" icon="arrowUpRight" aria-label="Open profile" /></div>}><a className="link" href="#">Ada Lovelace</a></HoverCard> this morning.</Text>,
    code: (p) => `<HoverCard${p.side !== "top" ? ` side="${str(p.side)}"` : ""}${p.align !== "center" ? ` align="${str(p.align)}"` : ""} content={<ProfilePreview />}>\n  <a href="#">Ada Lovelace</a>\n</HoverCard>`,
    cssBlocks: ["Hover card"], related: ["tooltip", "avatar"],
  },
  {
    slug: "popover", name: "Popover", group: "Overlays", description: "A click-opened floating panel for any content: filters, forms, pickers. Anchored to its trigger and flipped to fit.",
    usage: ["For choices that are not a list of actions; menus are Dropdowns.", "Focus moves in on open; Escape, a click outside or tabbing out closes it and returns focus to the trigger.", "Pass content as a function to get close, e.g. for an Apply button."],
    controls: { label: { type: "text", default: "Filter" }, side: { type: "select", options: ["bottom", "top"], default: "bottom" }, align: { type: "select", options: ["start", "center", "end"], default: "start" } },
    extraProps: [{ name: "content", type: "ReactNode | (close) => ReactNode" }, { name: "open / onOpenChange", type: "boolean / (open) => void", description: "Controlled visibility." }, { name: "icon / variant / color / size / triggerLabel", type: "Button props", description: "Style the default trigger." }, { name: "trigger", type: "(props, open) => ReactNode", description: "Render your own trigger with the props spread onto it." }, { name: "width", type: "number | string", description: "Panel width; defaults to the content, up to --popover-max-width." }, { name: "panelClassName", type: "string" }],
    render: (p) => <Popover label={str(p.label)} icon="slidersHorizontal" side={opt(p.side, "bottom")} align={opt(p.align, "start")} width={280} content={(close) => <div className="stack"><Field label="Status"><Select options={[{ value: "any", label: "Any" }, { value: "open", label: "Open" }, { value: "closed", label: "Closed" }]} /></Field><Checkbox label="Only assigned to me" /><div className="row" style={{ justifyContent: "flex-end" }}><Button variant="ghost" onClick={close}>Reset</Button><Button variant="fill" color="primary" onClick={close}>Apply</Button></div></div>} />,
    code: (p) => `<Popover label="${str(p.label)}" icon="slidersHorizontal"${p.side !== "bottom" ? ` side="${str(p.side)}"` : ""}${p.align !== "start" ? ` align="${str(p.align)}"` : ""} width={280} content={(close) => (\n  <div className="stack">\n    <Field label="Status"><Select options={statuses} /></Field>\n    <Checkbox label="Only assigned to me" />\n    <Button variant="fill" color="primary" onClick={close}>Apply</Button>\n  </div>\n)} />`,
    cssBlocks: ["Popover"], related: ["dropdown", "hover-card"],
  },
  {
    slug: "drawer", name: "Drawer", group: "Overlays", description: "A Modal that slides in from an edge at full height, for detail views, filters and settings.",
    usage: ["Same props as Modal, plus side and size; focus trapping, Escape and returning focus come from the native dialog.", "resizable puts a handle on the free edge: drag it, or focus it and use the arrow keys (Shift for bigger steps, Home and End for the limits); double-click resets. inset floats the panel --layout-gap off the edges.", "The body scrolls between a fixed header and footer."],
    controls: { title: { type: "text", default: "Acme Inc." }, description: { type: "text", default: "Workspace details" }, side: { type: "select", options: ["right", "left", "bottom"], default: "right" }, size: { type: "select", options: SIZES, default: "md" }, header: { type: "boolean", doc: "Custom header content (ReactNode) instead of title and description. Clear the title and description for no header: the close button floats in the corner." }, footer: { type: "boolean", doc: "Footer actions (ReactNode). None by default." }, resizable: { type: "boolean", doc: "Drag the free edge, or focus it and use the arrow keys, to resize. Double-click resets." }, inset: { type: "boolean", doc: "Float --layout-gap off the viewport edges, rounded all round." } },
    extraProps: [{ name: "closeLabel", type: "string", default: "Close", description: "Accessible name of the X button." }, { name: "minSize", type: "number", default: "240 (160 at the bottom)", description: "Smallest width (or height) in px when resizing." }, { name: "open / onClose", type: "boolean / () => void" }, { name: "footer", type: "ReactNode" }, { name: "hideClose / dismissible / preventClose", type: "boolean", description: "As on Modal. dismissible={false} blocks only the backdrop; preventClose blocks every way out." }, { name: "returnFocus", type: "RefObject<HTMLElement | null> | (() => HTMLElement | null)", description: "As on Modal: where focus goes after closing if the opener is gone or disabled." }],
    render: (p) => <DrawerDemo p={p} />,
    code: (p) => `<Drawer open={open} onClose={() => setOpen(false)}${p.side !== "right" ? ` side="${str(p.side)}"` : ""}${p.size !== "md" ? ` size="${str(p.size)}"` : ""}${p.resizable ? " resizable" : ""}${p.inset ? " inset" : ""} ${p.header ? `\n  header={<TextPair leading={<Avatar name="${str(p.title) || "Acme Inc."}" shape="square" />} title="${str(p.title) || "Acme Inc."}" description="Team plan" />}` : `${str(p.title) ? ` title="${str(p.title)}"` : ""}${str(p.description) ? ` description="${str(p.description)}"` : ""}`}${p.footer ? `\n  footer={<Button variant="fill" color="primary">Edit</Button>}` : ""}\n>\n  …\n</Drawer>`,
    cssBlocks: ["Drawer"], related: ["modal", "split"],
  },
  {
    slug: "confirm-dialog", name: "ConfirmDialog", group: "Overlays", description: "A small Modal that asks before doing something, as a component or as await confirm() from anywhere.",
    usage: ["Name the action on the button (Delete project), not Yes or OK.", "Set danger when something is lost for good: the button turns red and focus starts on Cancel. Otherwise focus starts on the confirm button.", "Enter presses the focused button only, so it never confirms from the text field. Escape and a click on the backdrop cancel.", "confirm() needs one Confirmer mounted near the root and resolves to true or false. Calls made while a dialog is open wait their turn."],
    controls: { title: { type: "text", default: "Publish this page?", tsType: "ReactNode" }, description: { type: "text", default: "Everyone with the link will be able to read it.", tsType: "ReactNode" }, confirmLabel: { type: "text", default: "Publish", tsType: "ReactNode", doc: "\"Confirm\" when left out." }, cancelLabel: { type: "text", default: "Cancel", tsType: "ReactNode" }, danger: { type: "boolean", doc: "Red confirm button; focus starts on Cancel." }, requireText: { type: "text", doc: "A word to type before the confirm button is enabled." }, helper: { type: "boolean", label: "confirm()", doc: "Ask with the confirm() helper instead of the component." } },
    states: [
      { name: "Default", props: {} },
      { name: "Danger", props: { title: "Delete this project?", description: "Its files and history are removed for good.", confirmLabel: "Delete project", danger: true } },
      { name: "Type to confirm", props: { title: "Delete workspace?", description: "All projects and members in it are removed for good.", confirmLabel: "Delete workspace", danger: true, requireText: "acme" } },
      { name: "await confirm()", props: { title: "Discard changes?", description: "Your edits since the last save will be lost.", confirmLabel: "Discard", danger: true, helper: true }, description: "Asks from an event handler and shows what the promise resolved to." },
    ],
    extraProps: [{ name: "open", type: "boolean" }, { name: "onConfirm", type: "() => void" }, { name: "onCancel", type: "() => void", description: "Cancel, Escape or a click on the backdrop." }, { name: "helper", type: "confirm(options) => Promise<boolean>", description: "Not a prop: the imperative helper. Takes title, description, confirmLabel, cancelLabel, danger and requireText." }],
    render: (p) => <ConfirmDialogDemo key={String(bool(p.helper))} p={p} />,
    code: (p) => {
      const o = ([["title", p.title], ["description", p.description], ["confirmLabel", p.confirmLabel], ["cancelLabel", p.cancelLabel === "Cancel" ? "" : p.cancelLabel], ["requireText", p.requireText]] as const).filter(([, v]) => str(v));
      return p.helper
        ? `const ok = await confirm({\n${o.map(([k, v]) => `  ${k}: ${JSON.stringify(v)},\n`).join("")}${p.danger ? "  danger: true,\n" : ""}});\nif (ok) discard();\n\n// once, near the root:\n<Confirmer />`
        : `<ConfirmDialog\n  open={open}\n${o.map(([k, v]) => `  ${k}=${q(str(v))}\n`).join("")}${p.danger ? "  danger\n" : ""}  onConfirm={() => { setOpen(false); run(); }}\n  onCancel={() => setOpen(false)}\n/>`;
    },
    cssBlocks: ["Modal"], related: ["modal", "toast", "button"],
  },
  {
    slug: "tour", name: "Tour", group: "Overlays", description: "Step-by-step pointers for onboarding: dims the page, cuts out one element at a time and anchors a panel to it.",
    usage: ["Keep it to a few steps, each about one thing on the page.", "Point at an element with a CSS selector or a ref. The cutout takes that element's corners, so target the element that has the visible box.", "Left and Right arrows move between steps, Escape and Skip close. Focus starts in the panel and goes back to where it was.", "A step whose target is not on the page shows its panel in the middle of the window."],
    controls: { placement: { type: "select", options: ["top", "bottom", "left", "right"], default: "bottom", doc: "Set per step; here it moves the first step's panel. It moves to another side when there is no room." } },
    states: [{ name: "Three steps", props: {} }],
    extraProps: [{ name: "steps", type: "TourStep[]", description: "{ target: string | RefObject<HTMLElement>, title, description?, placement? }" }, { name: "open", type: "boolean", description: "Opening starts at the first step." }, { name: "onClose", type: "() => void", description: "Done, Skip or Escape." }, { name: "onStepChange", type: "(index: number) => void" }],
    render: (p) => (p.still ? <TourStill /> : <TourDemo p={p} />),
    code: (p) => `const publish = useRef<HTMLButtonElement>(null);\n\n<Tour\n  open={open}\n  onClose={() => setOpen(false)}\n  steps={[\n    { target: "#toolbar", title: "Format as you write", description: "Alignment and lists live here."${p.placement !== "bottom" ? `, placement: "${str(p.placement)}"` : ""} },\n    { target: "#drafts", title: "Pick up a draft", description: "Unpublished work waits here.", placement: "right" },\n    { target: publish, title: "Share it", description: "Publish when it is ready.", placement: "top" },\n  ]}\n/>`,
    cssBlocks: ["Tour", "Popover"], related: ["popover", "steps", "tooltip"],
  },
  {
    slug: "command-palette", name: "CommandPalette", group: "Overlays", description: "Search and run any command from the keyboard, grouped, with shortcuts. Opens with ⌘K.",
    usage: ["Commands are data: label, icon, group, keywords and onSelect.", "Pass onOpen to bind ⌘K / Ctrl+K; the same keys close it.", "Shortcuts on commands are shown, not bound; bind them where the actions live."],
    controls: { placeholder: { type: "text", default: "Type a command or search…" }, hotkey: { type: "boolean", default: true, doc: "Pass onOpen so ⌘K / Ctrl+K opens it." } },
    extraProps: [{ name: "open / onClose / onOpen", type: "boolean / () => void" }, { name: "commands", type: "Command[]", description: "{ id, label, description?, icon?, shortcut?: string[], group?, keywords?, disabled?, onSelect }" }, { name: "emptyText", type: "ReactNode", default: "\"No results\"" }],
    render: (p) => <CommandPaletteDemo p={p} />,
    code: (p) => `<CommandPalette\n  open={open}\n  onClose={() => setOpen(false)}${p.hotkey ? "\n  onOpen={() => setOpen(true)}" : ""}\n  commands={[\n    { id: "new", label: "New document", icon: "plus", shortcut: ["⌘", "N"], group: "Actions", onSelect: create },\n    { id: "settings", label: "Open settings", icon: "settings", group: "Navigation", keywords: ["preferences"], onSelect: openSettings },\n  ]}\n/>`,
    cssBlocks: ["Command palette"], related: ["kbd", "modal", "autocomplete"],
  },
  /* ---------------- Data ---------------- */
  {
    slug: "avatar", name: "Avatar", group: "Data", description: "An image, emoji, icon or initials, with presence, in six sizes. Groups overlap with masked outlines.",
    controls: { name: { type: "text", default: "Ada Lovelace" }, src: { type: "text" }, emoji: { type: "text", doc: "Shown instead of initials, e.g. for a project." }, icon: { type: "select", options: ["", ...ICONS], default: "", doc: "Shown instead of initials when there is no image or emoji." }, size: { type: "select", options: ["xs", "sm", "md", "lg", "xl", "2xl"], default: "md" }, shape: { type: "select", options: ["circle", "rounded", "square"], default: "circle" }, presence: { type: "select", options: ["", "online", "away", "busy", "offline"], default: "" }, group: { type: "boolean", doc: "Show as an AvatarGroup." } },
    extraProps: [{"name": "AvatarGroup", "type": "{ size?, max?, children }", "description": "Overlapping row; max collapses the rest into a +N counter."}],
    render: (p) => bool(p.group) ? <AvatarGroup size={opt(p.size, "md")} max={3}><Avatar name={str(p.name)} src={str(p.src) || undefined} presence={opt(p.presence, undefined) as never} /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" /><Avatar name="Katherine Johnson" /></AvatarGroup> : <Avatar name={str(p.name)} src={str(p.src) || undefined} emoji={str(p.emoji) || undefined} icon={opt(p.icon, undefined) as never} size={opt(p.size, "md")} shape={opt(p.shape, "circle")} presence={opt(p.presence, undefined) as never} />,
    code: (p) => bool(p.group) ? `<AvatarGroup${p.size !== "md" ? ` size="${str(p.size)}"` : ""} max={3}>\n  <Avatar name="${str(p.name)}" />\n  <Avatar name="Grace Hopper" />\n  …\n</AvatarGroup>` : `<Avatar name="${str(p.name)}"${p.src ? ` src="${str(p.src)}"` : ""}${p.emoji ? ` emoji="${str(p.emoji)}"` : ""}${p.icon ? ` icon="${str(p.icon)}"` : ""}${p.size !== "md" ? ` size="${str(p.size)}"` : ""}${p.shape === "square" ? ' shape="square"' : ""}${p.presence ? ` presence="${str(p.presence)}"` : ""} />`,
    cssBlocks: ["Avatar", "Avatar group"], related: ["hover-card"],
  },
  {
    slug: "avatar-group", name: "AvatarGroup", group: "Data", description: "Several avatars as one: an overlapping row, or a stack that fits in a single avatar's space.",
    usage: ["row overlaps the avatars, each masking an outline where the next one sits; max caps how many show.", "stack packs them into one avatar-sized square: one fills it, two sit on a diagonal, three or four share a 2×2 grid.", "Past the limit a +N counter takes the last spot; counter={false} hides it."],
    controls: { variant: { type: "select", options: ["row", "stack"], default: "row" }, count: { type: "number", default: 6, min: 1, max: 9, doc: "Avatars passed in (demo only)." }, max: { type: "number", default: 4, min: 1, max: 9, doc: "Row only: avatars shown before the counter." }, counter: { type: "boolean", default: true, doc: "+N for the rest." }, size: { type: "select", options: ["xs", "sm", "md", "lg", "xl", "2xl"], default: "lg" } },
    states: [{ name: "Row", props: {} }, { name: "Stack of two", props: { variant: "stack", count: 2, size: "xl" } }, { name: "Stack of three", props: { variant: "stack", count: 3, size: "xl" } }, { name: "Stack with more", props: { variant: "stack", count: 7, size: "xl" } }],
    extraProps: [{ name: "children", type: "ReactNode[]", description: "Avatar elements." }],
    render: (p) => (
      <AvatarGroup variant={opt(p.variant, "row")} max={num(p.max, 4)} counter={p.counter !== false} size={opt(p.size, "lg")}>
        {["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Linus Torvalds", "Margaret Hamilton", "Dennis Ritchie", "Barbara Liskov", "Tim Berners-Lee"].slice(0, num(p.count, 6)).map((n) => <Avatar key={n} name={n} />)}
      </AvatarGroup>
    ),
    code: (p) => `<AvatarGroup${p.variant === "stack" ? ' variant="stack"' : ""}${p.variant !== "stack" ? ` max={${num(p.max, 4)}}` : ""}${p.counter === false ? " counter={false}" : ""}${p.size !== "md" ? ` size="${str(p.size)}"` : ""}>\n  <Avatar name="Ada Lovelace" />\n  <Avatar name="Grace Hopper" />\n  …\n</AvatarGroup>`,
    cssBlocks: ["Avatar group"], related: ["avatar"],
  },
  {
    slug: "date-avatar", name: "DateAvatar", group: "Data", description: "A calendar-page tile in the Avatar sizes and shapes: weekday or month above the day.",
    usage: ["Use it beside a TextPair for events, deadlines and bookings, the way an Avatar sits beside a person.", "xs only fits the day."],
    controls: { date: { type: "text", default: "2026-10-29" }, top: { type: "select", options: ["weekday", "month"], default: "weekday" }, size: { type: "select", options: ["xs", "sm", "md", "lg", "xl", "2xl"], default: "lg" }, shape: { type: "select", options: ["circle", "rounded", "square"], default: "rounded" } },
    states: [{ name: "Default", props: {} }, { name: "Sizes", props: { sizes: true } }, { name: "Month", props: { top: "month", size: "xl" } }],
    extraProps: [{ name: "date", type: "Date | string | number" }, { name: "locale", type: "string", description: "Defaults to the browser's locale." }],
    render: (p) => {
      const date = (str(p.date) || "2026-10-29") + "T12:00";
      return bool(p.sizes)
        ? <div className="row">{(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((s) => <DateAvatar key={s} date={date} size={s} top={opt(p.top, "weekday")} shape={opt(p.shape, "rounded")} />)}</div>
        : <DateAvatar date={date} top={opt(p.top, "weekday")} size={opt(p.size, "lg")} shape={opt(p.shape, "rounded")} />;
    },
    code: (p) => `<DateAvatar date={new Date("${str(p.date) || "2026-10-29"}")}${p.top === "month" ? ' top="month"' : ""}${p.size !== "md" && !p.sizes ? ` size="${str(p.size)}"` : ""}${p.shape !== "rounded" ? ` shape="${str(p.shape)}"` : ""} />`,
    cssBlocks: ["Avatar"], related: ["avatar", "calendar"],
  },
  {
    slug: "data-list", name: "DataList", group: "Data", description: "Label and value rows on one grid; labels share a column capped by a token.",
    controls: { align: { type: "select", options: ["start", "end"], default: "start" }, size: { type: "select", options: ["sm", "md"], default: "md" }, gap: { type: "select", options: ["sm", "md", "lg"], default: "md" }, divided: { type: "boolean" }, even: { type: "boolean", doc: "Every row the same height, so avatars and badges don't make rows uneven." }, labelWidth: { type: "text", default: "", doc: "Fixed label column, any CSS length, so several lists line up." }, icons: { type: "boolean" } },
    render: (p) => <DataList align={opt(p.align, "start")} size={opt(p.size, "md")} gap={opt(p.gap, "md")} divided={bool(p.divided)} even={bool(p.even)} labelWidth={str(p.labelWidth) || undefined} items={[{ icon: bool(p.icons) ? "user" : undefined, label: "Owner", value: <span className="row"><Avatar name="Ada Lovelace" size="xs" />Ada Lovelace</span> }, { icon: bool(p.icons) ? "calendar" : undefined, label: "Created", value: "March 2, 2021" }, { icon: bool(p.icons) ? "settings" : undefined, label: "Status", value: <Badge color="success" dot>Active</Badge> }]} />,
    code: (p) => jsx("DataList", { align: p.align === "end" ? q("end") : undefined, size: p.size === "sm" ? q("sm") : undefined, gap: p.gap !== "md" ? q(str(p.gap)) : undefined, divided: bool(p.divided), even: bool(p.even), labelWidth: str(p.labelWidth) ? q(str(p.labelWidth)) : undefined, items: `{[\n    { ${p.icons ? 'icon: "user", ' : ""}label: "Owner", value: <span className="row"><Avatar name="Ada Lovelace" size="xs" />Ada Lovelace</span> },\n    { ${p.icons ? 'icon: "calendar", ' : ""}label: "Created", value: "March 2, 2021" },\n    { ${p.icons ? 'icon: "settings", ' : ""}label: "Status", value: <Badge color="success" dot>Active</Badge> },\n  ]}` }),
    extraProps: [{ name: "items", type: "{ label: ReactNode; value: ReactNode; icon?: IconName }[]", description: "Values can be any element: badges, avatars, links." }, { name: "children", type: "DataListItem", description: "Rows written as <DataListItem label=\"Position\">…</DataListItem>, after any items. A single form control in the value is labelled by the row's label (clicking it focuses the control); several become a group named by the label and share the width equally. Leave out label for a full-width value." }],
    cssBlocks: ["Data list"], related: ["table"],
  },
  {
    slug: "table", name: "Table", group: "Data", description: "Reorder, resize, edit, sort, hide, select rows, fixed columns, sticky header and footer.",
    usage: [
      "Pick layout=\"auto\" for read-only data whose text should wrap: the browser sizes the columns, so there are no pixel widths to choose. Keep the default for columns people resize, fix in place or scan as single lines.",
      "Tables with columnMenu sort themselves. To sort in the app or on the server, pass sort: rows then show in the order you give them, and sort only sets the arrow. sort={null} means no sort, still in your order.",
      "onSortChange or sortHref makes the header labels clickable, with or without columnMenu. Use sortHref when the order belongs in the URL, so back, reload and shared links keep it. The code below shows it with a server page.",
      "Use stack for tables people read on a phone. Cards keep the column order; sorting, the column menu and select all move to a strip above them.",
      "printable takes care of the table only. A parent with a fixed height or its own scrolling can still cut it off on paper, so release that parent in your print styles, e.g. @media print { .panel { height: auto; overflow: visible; } }. Safari can't repeat a header or keep table rows whole, so there the header prints once and a tall row can split between pages.",
      "sortHref and render are functions, which a server component can't pass. Keep the page on the server and put the Table in a \"use client\" component.",
    ],
    controls: { layout: { type: "select", options: ["fixed", "auto"], default: "fixed", doc: "\"auto\": the table fills its container, the browser sizes the columns and text wraps. resizable, fill and the columns' flex, minWidth and sticky have no effect, because they need known pixel widths." }, editable: { type: "boolean", default: true, doc: "Off: cells are plain text, even in columns marked editable." }, selectable: { type: "boolean", default: true }, reorderable: { type: "boolean", default: true }, resizable: { type: "boolean", default: true }, fill: { type: "boolean", doc: "Stretch to the container; the last non-sticky column (or one with flex) takes the extra width." }, rowAnchors: { type: "boolean", doc: "Rows get an anchor-name; hover a name to see a panel aligned to the whole row." }, columnMenu: { type: "boolean", default: true }, bordered: { type: "boolean" }, compact: { type: "boolean" }, spacious: { type: "boolean", doc: "Taller rows." }, plain: { type: "boolean", doc: "No frame or fills; lines between rows, edges flush with the text." }, stack: { type: "boolean", doc: "Rows become cards, with the column name beside each value, while the table is under 640px wide. It goes by the table's own width, so it also works in a side panel. maxHeight, sticky and resizable don't apply to cards." }, printable: { type: "boolean", doc: "Prints the whole table at the width of the page, black on white: text wraps, the header repeats on every page, rows aren't split and the footer comes once, at the end. A table with stack prints as a table, not as cards." } },
    states: [{ name: "Default", props: {} }, { name: "Plain", props: { plain: true, spacious: true, selectable: false, fill: true } }],
    render: (p) => <TableDemo p={p} />,
    code: (p) => `type Person = { id: string; name: string; email: string; role: string; commits: number };\n\nconst columns: Column<Person>[] = [\n  { key: "name", header: "Name", width: 160, sticky: "left", editable: true },\n  { key: "email", header: "Email", width: 220, editable: true, mono: true },\n  { key: "role", header: "Role", width: 120, editable: true },\n  { key: "commits", header: "Commits", width: 110, align: "end", mono: true },\n  // "auto" measures the widest cell; the column never stretches beyond it.\n  { key: "actions", header: "", width: "auto", sticky: "right", noMenu: true, render: () => <span className="row"><Button size="sm">Preview</Button><Dropdown size="sm" variant="ghost" icon="more" hideChevron triggerLabel="More" align="right"><ListItem label="Send now" color="primary" /><ListItem label="Delete" danger /></Dropdown></span> },\n];\nconst [rows, setRows] = useState<Person[]>(people);\n\n` + jsx("Table", { columns: "{columns}", rows: "{rows}", rowKey: "{(row) => row.id}", layout: p.layout === "auto" ? q("auto") : undefined, editable: bool(p.editable) ? undefined : "{false}", selectable: bool(p.selectable), reorderable: bool(p.reorderable), resizable: bool(p.resizable), fill: bool(p.fill), rowAnchors: bool(p.rowAnchors), columnMenu: bool(p.columnMenu), bordered: bool(p.bordered), compact: bool(p.compact), spacious: bool(p.spacious), plain: bool(p.plain), stack: bool(p.stack), printable: bool(p.printable), maxHeight: "{280}", onCellChange: "{(rowIndex, key, value) =>\n    setRows((r) => r.map((row, i) => (i === rowIndex ? { ...row, [key]: value } : row)))\n  }", onSelectionChange: "{(keys) => setSelected(keys)}" }) + sortExample,
    extraProps: [{ name: "columns", type: "Column<Row>[]", description: "key, header, width (px, or \"auto\" to fit the widest cell; with layout=\"auto\" px is a preferred width), minWidth, flex, align, sticky ('left' | 'right'), editable, mono, render(row, i, { anchor }), editor(props), sortValue(row), sortable (false: no sort controls), secondary (in cards, true: smaller and muted, \"hide\": left out, for screen readers too, so only for what people can find elsewhere, such as on the row's own page), contextMenu(row, i, { edit }), noMenu." }, { name: "rows", type: "Row[]", description: "Plain objects; cells read row[column.key] unless the column has render." }, { name: "rowAnchors", type: "boolean", description: "Each row gets anchor-name --table-row-<key> (key sanitized to a dashed-ident) and render receives it as { anchor }, for a HoverCard that belongs to the row." }, { name: "rowKey", type: "(row, index) => string" }, { name: "onCellChange", type: "(rowIndex: number, key: string, value: unknown) => void", description: "Index into the original rows, the column key, and the new value (string for the text editor, whatever a custom editor set)." }, { name: "onSelectionChange", type: "(keys: string[]) => void", description: "Row keys currently selected." }, { name: "onColumnsChange", type: "(columns: { key, width, hidden, label? }[]) => void", description: "After reorder, resize, hide or rename." }, { name: "sort", type: "{ key: string; dir: \"asc\" | \"desc\" } | null", description: "Controlled sort (TableSort). Rows are shown in the order given; this column gets the arrow and aria-sort. Leave it out and the table sorts the rows itself." }, { name: "onSortChange", type: "(sort: TableSort | null) => void", description: "Every sort change, from the header or the menu. Header labels become buttons: ascending, descending, then no sort (null)." }, { name: "sortHref", type: "(key: string, dir: \"asc\" | \"desc\") => string", description: "Header labels and the menu's sort items become links: ascending, then descending, then ascending. Wins over onSortChange, which isn't called." }, { name: "footer", type: "Record<columnKey, ReactNode>", description: "Sticky footer cells by column key." }],
    cssBlocks: ["Table"], related: ["data-list", "checkbox"],
  },
  {
    slug: "attachment", name: "Attachment", group: "Data", description: "Square image thumbnail or 2:1 file card with the format and name.",
    controls: { type: { type: "select", options: ["image", "file"], default: "file" }, name: { type: "text", default: "pour-over-recipe.pdf" }, size: { type: "select", options: ["sm", "md"], default: "md" }, removable: { type: "boolean" } },
    extraProps: [{"name": "attachment", "type": "{ id, type: \"image\" | \"file\", name, url?, size?, uploading?, error? }", "description": "uploading: true spins, 0–100 fills a ring over the preview. error marks a failed upload."}, {"name": "onRetry", "type": "() => void", "description": "Retry button over a failed attachment."}, {"name": "onRemove", "type": "() => void", "description": "Shows the corner remove button."}, {"name": "onClick", "type": "() => void", "description": "Makes the thumbnail a button."}],
    render: (p) => <Attachment attachment={{ id: "a", type: opt(p.type, "file"), name: str(p.name), url: p.type === "image" ? "https://picsum.photos/seed/coffee1/160" : undefined, size: "120 KB" }} size={opt(p.size, "md")} onRemove={bool(p.removable) ? () => {} : undefined} />,
    code: (p) => `<Attachment attachment={{ id: "a", type: "${str(p.type)}", name: "${str(p.name)}"${p.type === "image" ? ', url: "…"' : ""}, size: "120 KB" }}${p.size === "sm" ? ' size="sm"' : ""}${p.removable ? " onRemove={remove}" : ""} />`,
    cssBlocks: ["Attachment"], related: ["attachment-list", "drop-zone", "composer"],
  },
  {
    slug: "attachment-list", name: "AttachmentList", group: "Data", description: "A row of Attachments that can be removed, clicked and reordered, wrapping or scrolling when it runs out of room.",
    usage: ["The list is controlled: update your array in onRemove and onReorder.", "Drag an item to reorder, on touch after holding it for a moment, or focus it and press Alt+Left / Alt+Right. Moves are announced to screen readers. Delete or Backspace removes the focused item.", "Use layout=\"scroll\" where height is tight, like a composer; \"wrap\" shows everything."],
    controls: { layout: { type: "select", options: ["wrap", "scroll"], default: "wrap" }, size: { type: "select", options: ["sm", "md"], default: "md" }, count: { type: "number", default: 3, min: 1, max: 6, step: 1, doc: "Number of sample attachments." }, removable: { type: "boolean", default: true, doc: "Pass onRemove." }, reorderable: { type: "boolean", default: true, doc: "Pass onReorder." }, clickable: { type: "boolean", doc: "Pass onClick." }, uploading: { type: "boolean", doc: "First item spins, second fills a ring." }, failed: { type: "boolean", doc: "The last item's upload failed." } },
    states: [{ name: "Default", props: {} }, { name: "Uploading", props: { uploading: true }, description: "A local preview right away, with a spinner or a progress ring until the upload finishes." }, { name: "Failed", props: { failed: true }, description: "A danger outline and a retry button; retrying restarts the upload." }, { name: "Scroll", props: { layout: "scroll", count: 6 }, description: "One line that scrolls sideways." }, { name: "Wrap", props: { count: 6 }, description: "Flows onto more lines." }, { name: "Read only", props: { removable: false, reorderable: false, clickable: true }, description: "No remove or reorder; clicking opens an item." }],
    extraProps: [{ name: "attachments", type: "AttachmentData[]", description: "{ id, type: \"image\" | \"file\", name, url?, size?, uploading?, error? }. uploading: true spins, 0–100 fills a ring; set url to URL.createObjectURL(file) for an instant preview. error: the upload failed, with a retry button when onRetry is set." }, { name: "onRemove", type: "(id) => void", description: "Shows each item's remove button." }, { name: "onReorder", type: "(ids: string[]) => void", description: "The ids in their new order." }, { name: "onClick", type: "(attachment) => void", description: "Makes each item a button." }, { name: "onRetry", type: "(id) => void", description: "Retry button on failed attachments (those with error)." }, { name: "aria-label", type: "string", default: "\"Attachments\"" }],
    render: (p) => <AttachmentListDemo key={`${num(p.count, 3)}-${bool(p.uploading)}-${bool(p.failed)}`} p={p} />,
    code: (p) => `<AttachmentList\n  attachments={files}${p.size === "sm" ? '\n  size="sm"' : ""}${p.layout === "scroll" ? '\n  layout="scroll"' : ""}${p.removable ? "\n  onRemove={(id) => setFiles(files.filter((f) => f.id !== id))}" : ""}${p.reorderable ? "\n  onReorder={(ids) => setFiles(ids.map((id) => files.find((f) => f.id === id)!))}" : ""}${p.clickable ? "\n  onClick={(file) => open(file)}" : ""}\n/>`,
    cssBlocks: ["Attachment list"], related: ["attachment", "composer", "drop-zone"],
  },
  {
    slug: "sortable-list", name: "SortableList", group: "Data", description: "A vertical list of items you render, reordered by dragging with a mouse or a finger, from the keyboard, or with buttons.",
    usage: ["The list is controlled: onReorder receives the items in their new order, so it can be your state setter.", "Set handle and spread handleProps on a Button when items hold buttons, links or fields, so only the grip drags. Without it the whole item drags and takes focus. On touch the grip drags right away and the page scrolls from everywhere else; a whole item has to be held for a moment first.", "moveButtons fills moveButtons in the renderItem state with Move up and Move down buttons, for people who can't drag. Place them where you like; at the ends they look disabled but keep focus.", "Focus the grip or the item and press Alt+Up / Alt+Down to move it. Each move is announced, like \"Moved Billing to position 2 of 5\"; pass getLabel so it reads the item's name.", "For your own markup or a horizontal list, use the useSortable hook this is built on (DocumentTabs and AttachmentList use it too). Give it ids, orientation and onReorder(ids), spread containerProps on the list and itemProps(id, name) on each item, and style the item whose id is dragging. For a grip, put data-id on the item and handleProps(id, name) on a button in it. move(id, 1) moves an item from code. Render announcement in a visually hidden aria-live=\"polite\" element beside the list, not inside it."],
    controls: { handle: { type: "boolean", default: true, doc: "Reorder from a grip button only: render <Button {...handleProps} /> in each item. Off: the whole item drags and takes focus." }, moveButtons: { type: "boolean", doc: "Fills moveButtons for renderItem with Move up and Move down buttons." }, example: { type: "select", options: ["list", "cards"], default: "list", doc: "Demo only: List rows or Cards." } },
    states: [{ name: "Settings list", props: { handle: true, example: "list" } }, { name: "Cards", props: { handle: true, example: "cards" }, description: "Each item is a Card with a grip." }, { name: "Move buttons", props: { handle: true, moveButtons: true, example: "cards" }, description: "Buttons as well as the grip, at the end of each row." }, { name: "Whole item", props: { handle: false, example: "cards" }, description: "No grip: drag a card anywhere, or focus it and press Alt+Up / Alt+Down." }],
    extraProps: [{ name: "items", type: "T[]" }, { name: "getId", type: "(item: T) => string", description: "A unique, stable id." }, { name: "getLabel", type: "(item: T) => string", default: "getId", description: "Name used in the labels of the grip and the move buttons, and in the announcement." }, { name: "renderItem", type: "(item: T, { dragging, handleProps, moveButtons }) => ReactNode", description: "handleProps are Button props for the grip, empty without handle. moveButtons are the two buttons, null without the prop. The dragged item already follows the pointer, slightly lifted." }, { name: "onReorder", type: "(items: T[]) => void", description: "The items in their new order." }, { name: "aria-label", type: "string" }],
    render: (p) => <SortableListDemo key={str(p.example)} p={p} />,
    code: (p) => {
      const grip = p.handle ? "<Button {...handleProps} />" : "";
      const state = [p.handle && "handleProps", p.moveButtons && "moveButtons"].filter(Boolean).join(", ");
      const args = state ? `(section, { ${state} })` : "(section)";
      const buttons = p.moveButtons ? "\n__{moveButtons}" : "";
      const body = p.example === "cards"
        ? `    <Card size="sm">\n      <div className="row">${grip && `\n        ${grip}`}\n        <TextPair title={section.title} description={section.description} leading={<Icon name={section.icon} />}${p.moveButtons ? ' className="grow"' : ""} />${buttons.replace("__", "        ")}\n      </div>\n    </Card>`
        : `    <div className="row">${grip && `\n      ${grip}`}\n      <ListItem icon={section.icon} label={section.title} description={section.description} />${buttons.replace("__", "      ")}\n    </div>`;
      const list = `<SortableList\n  aria-label="Settings sections"\n  items={sections}\n  getId={(section) => section.id}\n  getLabel={(section) => section.title}\n  onReorder={setSections}${p.handle ? "\n  handle" : ""}${p.moveButtons ? "\n  moveButtons" : ""}\n  renderItem={${args} => (\n${body}\n  )}\n/>`;
      return p.example === "cards" ? list : `<List bordered>\n${list.replace(/^/gm, "  ")}\n</List>`;
    },
    cssBlocks: ["Sortable list"], related: ["list", "card", "attachment-list", "document-tabs"],
  },
  /* ---------------- Conversation ---------------- */
  {
    slug: "markdown", name: "Markdown", group: "Conversation", description: "Renders a markdown string, such as an AI reply or a comment, with uizg text, lists, code blocks, quotes and tables.",
    usage: ["Pass the source as children. In Chat or Message, use it as the content.", "Safe for untrusted text: HTML shows as text, and only http, https and mailto links become links. Images show as links to the image.", "Works while a reply streams in: pass the text so far, and an unclosed code fence renders as a code block.", "Line breaks in the source are kept, as in chat and comments."],
    controls: { size: { type: "select", options: ["sm", "md"], default: "md", doc: "sm for dense places such as comments." } },
    states: [
      { name: "Reply", props: { children: markdownReply } },
      { name: "Code", props: { children: markdownCode } },
      { name: "Table", props: { children: markdownTable } },
      { name: "Streaming", props: { children: markdownStreaming }, description: "The reply stops inside a code fence that isn't closed yet." },
    ],
    extraProps: [{ name: "children", type: "string", description: "Markdown: paragraphs, headings, bold, italic, code, links, nested and task lists, quotes, fenced code, rules and tables." }, { name: "mentions", type: "string[]", description: "Mentions in the text that show as tokens, exactly as written, e.g. [\"@Ada Lovelace\", \"/summarize\"]. Code stays code." }],
    render: (p) => <Markdown size={opt(p.size, "md")}>{str(p.children, markdownReply)}</Markdown>,
    code: (p) => `const reply = \`${str(p.children, markdownReply).replace(/`/g, "\\`")}\`;\n\n` + jsx("Markdown", { size: p.size === "sm" ? q("sm") : undefined }, "{reply}"),
    cssBlocks: ["Markdown", "Code block"], related: ["chat", "message", "code-block", "table"],
  },
  {
    slug: "composer", name: "Composer", group: "Conversation", description: "Growing textarea in a box with a ghost toolbar, attachments and a drop target.",
    controls: { placeholder: { type: "text", default: "Message…" }, submitLabel: { type: "text", default: "Send" }, expanded: { type: "boolean" }, attachments: { type: "boolean" }, tools: { type: "boolean", default: true }, mentions: { type: "boolean", doc: "Type @ for people, / for commands." } },
    states: [{ name: "Default", props: {} }, { name: "Mentions", props: { mentions: true, placeholder: "Type @ to mention or / for commands" }, description: "Arrow keys move, Enter or Tab picks, Escape closes. A picked item shows as a token: Backspace removes it whole and the caret steps over it." }],
    extraProps: [{"name": "mentions", "type": "{ trigger, items, onSelect?, token?, toText? }[]", "description": "Typing trigger at the start of a word opens a menu at the caret. items is an Option[] filtered by label, or (query) => Option[] or a promise of one. Picking inserts the trigger and label, shown as a token (token: false leaves plain text), then calls onSelect, where a command can run and change the value. The value stays a plain string."}, {"name": "value / onChange", "type": "string / (value) => void"}, {"name": "leading", "type": "ReactNode", "description": "Inline before the textarea, e.g. a sparkle icon."}, {"name": "onAttach / onDictate", "type": "() => void", "description": "Show the attach and dictate (voice-to-text) buttons at the bottom left, as in Chat. onRecord still works as a deprecated alias of onDictate."}, {"name": "onSubmit", "type": "(mentions: string[]) => void", "description": "Enter or the Send button; Shift+Enter inserts a line. Gets the mentions picked in the text, e.g. [\"@Ada Lovelace\"], to pass to Message or Markdown."}, {"name": "tools / actions", "type": "ReactNode", "description": "Left and right toolbar slots."}, {"name": "attachments / onRemoveAttachment", "type": "AttachmentData[] / (id) => void"}, {"name": "onFiles / accept", "type": "(files: File[]) => void / string", "description": "Makes the composer a drop target."}, {"name": "allowEmpty", "type": "boolean", "description": "Submit with attachments but no text."}, {"name": "submitIcon / submitIconPosition", "type": "IconName / \"leading\" | \"trailing\""}, {"name": "focus", "type": "boolean", "description": "Focus the textarea when it turns true."}],
    render: (p) => <ComposerDemo key={String(bool(p.attachments))} p={p} />,
    code: (p) => `<Composer value={draft} onChange={setDraft} onSubmit={send} placeholder="${str(p.placeholder)}"${p.expanded ? " expanded" : ""}${p.attachments ? " attachments={files} onRemoveAttachment={remove}" : ""} onFiles={addFiles}${p.tools ? ' tools={<Button variant="ghost" size="sm" icon="plus" />}' : ""}${p.mentions ? '\n  mentions={[\n    { trigger: "@", items: people },\n    { trigger: "/", items: commands, onSelect: (command) => run(command.value) },\n  ]}\n' : ""} />`,
    cssBlocks: ["Composer", "Mentions"], related: ["chat", "toolbar", "drop-zone"], previewAlign: "end",
  },
  {
    slug: "message", name: "Message", group: "Conversation", description: "One chat message: avatar, name, content as a bubble or plain text, and time and actions on hover. Chat renders its messages with it.",
    controls: { direction: { type: "select", options: ["incoming", "outgoing"], default: "incoming" }, variant: { type: "select", options: ["", "bubble", "plain"], default: "bubble", doc: "Defaults to bubble for outgoing, plain for incoming." }, avatar: { type: "boolean", default: true }, name: { type: "text", default: "Ada Lovelace" }, namePosition: { type: "select", options: ["top", "bottom"], default: "top", doc: "bottom: light text below the content, next to the actions, always visible." }, time: { type: "boolean", default: true, doc: "Shown with the actions on hover." }, actions: { type: "boolean", default: true }, reactions: { type: "boolean", default: true, doc: "With onReact the chips toggle and an add-reaction button joins the hover actions." }, typing: { type: "boolean" } },
    extraProps: [{ name: "reactions / onReact", type: "ReactionData[] / (emoji: string) => void", description: "Reactions below the content, on the message's side. See Reactions." }, { name: "reactionEmojis", type: "string[]", description: "Emojis in the add-reaction picker." }, { name: "avatar", type: "ReactNode", description: "Usually <Avatar size=\"sm\" />, so the name line centers on it." }, { name: "time", type: "Date" }, { name: "actions", type: "MessageAction[]", description: "{ icon, label, onClick? } buttons shown on hover or focus." }, { name: "attachments / citations / tasks", type: "AttachmentData[] / CitationData[] / { title, items }", description: "Shown below the content, as in Chat." }, { name: "mentions", type: "string[]", description: "Mentions in text content that show as tokens, exactly as written, e.g. [\"@Ada Lovelace\"]. For Markdown content, pass them to Markdown." }, { name: "animate", type: "boolean", description: "Animate in, for messages that arrive later." }, { name: "children", type: "ReactNode", description: "The content." }],
    render: (p) => <WithReactions>{(reactions, onReact) => <div style={{ width: "100%", display: "flex", flexDirection: "column" }}><Message reactions={bool(p.reactions) ? reactions : undefined} onReact={bool(p.reactions) ? onReact : undefined} direction={opt(p.direction, "incoming")} variant={opt(p.variant, undefined) as never} avatar={bool(p.avatar) ? <Avatar size="sm" name={str(p.name) || "Ada Lovelace"} /> : undefined} name={str(p.name) || undefined} namePosition={opt(p.namePosition, "top")} time={bool(p.time) ? new Date(2026, 8, 4, 9, 12) : undefined} actions={bool(p.actions) ? [{ icon: "copy", label: "Copy" }, { icon: "refresh", label: "Retry" }] : undefined} typing={bool(p.typing)}>The analytical engine weaves algebraic patterns just as the Jacquard loom weaves flowers and leaves.</Message></div>}</WithReactions>,
    code: (p) => jsx("Message", { direction: p.direction !== "incoming" ? q(str(p.direction)) : undefined, variant: str(p.variant) ? q(str(p.variant)) : undefined, avatar: bool(p.avatar) ? `{<Avatar size="sm" name="${str(p.name)}" />}` : undefined, name: str(p.name) ? q(str(p.name)) : undefined, namePosition: p.namePosition === "bottom" ? q("bottom") : undefined, time: bool(p.time) ? "{new Date()}" : undefined, actions: bool(p.actions) ? '{[{ icon: "copy", label: "Copy", onClick: copy }]}' : undefined, reactions: bool(p.reactions) ? "{reactions}" : undefined, onReact: bool(p.reactions) ? "{(emoji) => react(emoji)}" : undefined, typing: bool(p.typing) }, "The analytical engine weaves algebraic patterns…"),
    cssBlocks: ["Message", "Reactions"], related: ["chat", "avatar", "citations", "reactions"],
  },
  {
    slug: "emoji-picker", name: "EmojiPicker", group: "Conversation", description: "A searchable grid of emojis in categories, with an optional row of quick picks.",
    usage: ["Use it inside a Popover or a Card without padding: it pads itself so the list scrolls to the edge. Reactions uses it for its add-reaction button.", "Type to search by name or keyword; Enter picks the first result and Down moves into the grid. Arrow keys, Home and End move between emojis.", "quick puts frequent emojis first; selected marks the ones already chosen.", "Ships a curated set of about 250 common emojis. Pass categories for a full set, e.g. built from emojibase-data."],
    controls: { quick: { type: "boolean", default: true, doc: "A Frequently used row first." }, search: { type: "boolean", default: true, doc: "The search field." } },
    extraProps: [{ name: "onSelect", type: "(emoji: string) => void" }, { name: "quick", type: "string[]", description: "Emojis in the first row." }, { name: "selected", type: "string[]", description: "Marked as chosen." }, { name: "categories", type: "EmojiCategory[]", description: "{ name, emojis: [emoji, words][] }; defaults to emojiCategories." }, { name: "hideSearch", type: "boolean" }, { name: "autoFocus", type: "boolean", description: "Focus the search (or first emoji) on mount." }],
    previewOn: "surface",
    render: (p) => <Card style={{ width: "fit-content", margin: "auto", padding: 0, overflow: "hidden" }}><EmojiPicker quick={bool(p.quick) ? ["👍", "❤️", "😂", "🎉", "😮", "😢", "🙏", "👀"] : undefined} selected={["🎉"]} hideSearch={p.search === false} onSelect={(e) => toast(`Picked ${e}`)} /></Card>,
    code: (p) => jsx("EmojiPicker", { quick: bool(p.quick) ? '{["👍", "❤️", "😂", "🎉", "😮", "😢", "🙏", "👀"]}' : undefined, hideSearch: p.search === false, onSelect: "{(emoji) => insert(emoji)}" }),
    cssBlocks: ["EmojiPicker"], related: ["reactions", "popover"],
  },
  {
    slug: "feedback", name: "Feedback", group: "Conversation", description: "Thumbs up and down in a pill. The picked one grows to fill the pill; click it again to undo.",
    usage: ["Put it under an answer or a help article. onValueChange gets \"up\", \"down\" or null when undone.", "Controlled with value, or start from defaultValue.", "The labels are for screen readers and default to Helpful and Not helpful."],
    controls: { size: { type: "select", options: ["xs", "sm", "md", "lg"], default: "sm", doc: "xs: plain ghost buttons, as in Chat." }, defaultValue: { type: "select", options: ["none", "up", "down"], default: "none", doc: "Picked at the start." } },
    extraProps: [{ name: "value / defaultValue", type: "\"up\" | \"down\" | null" }, { name: "onValueChange", type: "(value) => void" }, { name: "upLabel / downLabel", type: "string", default: "Helpful / Not helpful", description: "Accessible names." }],
    render: (p) => <Feedback key={str(p.defaultValue)} size={opt(p.size, "sm")} defaultValue={p.defaultValue === "none" ? null : (p.defaultValue as "up" | "down")} onValueChange={(v) => toast(v ? `Thanks for the feedback` : "Feedback removed")} />,
    code: (p) => jsx("Feedback", { size: p.size === "sm" ? undefined : q(str(p.size)), defaultValue: p.defaultValue === "none" ? undefined : q(str(p.defaultValue)), onValueChange: "{(value) => save(value)}" }),
    cssBlocks: ["Feedback"], related: ["toggle-button", "reactions"],
  },
  {
    slug: "reactions", name: "Reactions", group: "Conversation", description: "Emoji chips with counts, highlighted when you reacted, plus an add-reaction button that opens a pill of quick emojis or a full EmojiPicker.",
    controls: { size: { type: "select", options: ["sm", "md"], default: "md" }, picker: { type: "boolean", default: true, doc: "The add-reaction button; needs onReact." }, pickerMode: { type: "select", options: ["quick", "more", "full"], default: "quick", doc: "quick: a pill of emojis. more: the pill plus a + for the full picker. full: the full picker at once." }, readOnly: { type: "boolean", doc: "No onReact: chips show counts and who reacted, but don't toggle." } },
    usage: ["Controlled: onReact gets the emoji to toggle, from a chip or the picker. Flip reacted, adjust count and users, and pass the new list back.", "Chips with users list them in a tooltip. Chips with a count of 0 are hidden.", "Message and Chat take the same reactions data and show the add-reaction button in their hover actions."],
    extraProps: [{ name: "reactions", type: "{ emoji, count, reacted?, users? }[]", description: "reacted: the current user reacted. users: names for the tooltip." }, { name: "onReact", type: "(emoji: string) => void", description: "Toggle the current user's reaction. Without it the chips are read-only." }, { name: "emojis", type: "string[]", default: "👍 ❤️ 😂 🎉 😮 🚀", description: "The quick emojis: the pill, or the full picker's first row (defaultReactionEmojis)." }, { name: "ReactionPicker", type: "{ onReact, emojis?, reactions?, mode? }", description: "Just the add-reaction button and picker, e.g. for a toolbar." }],
    render: (p) => <WithReactions>{(reactions, onReact) => <Reactions reactions={reactions} onReact={bool(p.readOnly) ? undefined : onReact} picker={bool(p.picker)} pickerMode={opt(p.pickerMode, "quick") as never} size={opt(p.size, "md")} />}</WithReactions>,
    code: (p) => `const [reactions, setReactions] = useState<ReactionData[]>([\n  { emoji: "👍", count: 3, reacted: true, users: ["You", "Grace Hopper", "Alan Turing"] },\n  { emoji: "🎉", count: 2, users: ["Grace Hopper", "Katherine Johnson"] },\n]);\n\n` + jsx("Reactions", { reactions: "{reactions}", onReact: bool(p.readOnly) ? undefined : "{(emoji) => setReactions(toggle(reactions, emoji))}", picker: bool(p.picker) ? undefined : "{false}", pickerMode: p.pickerMode && p.pickerMode !== "quick" ? q(str(p.pickerMode)) : undefined, size: p.size === "sm" ? q("sm") : undefined }),
    cssBlocks: ["Reactions"], related: ["message", "chat", "popover", "tooltip"],
  },
  {
    slug: "chat", name: "Chat", group: "Conversation", description: "Message list with arrivals animating in, hover details, attachments, citations, tasks and a composer.",
    controls: { avatars: { type: "boolean", doc: "Off: hideAvatars." }, names: { type: "boolean", default: true, doc: "Off: hideNames." }, groupMessages: { type: "boolean", doc: "Name and avatar once per run of messages from the same sender." }, namePosition: { type: "select", options: ["top", "bottom"], default: "bottom" }, time: { type: "boolean", default: true, doc: "Off: hideTime." }, actions: { type: "boolean", default: true, doc: "Off: hideActions." }, reactions: { type: "boolean", default: true, doc: "Off: hideReactions." }, dateTitles: { type: "boolean", doc: "A date title between messages from different days." }, typing: { type: "boolean" }, composer: { type: "boolean", default: true } },
    usage: ["Each message takes Message's options: avatar, name, variant, time, attachments, citations, tasks, actions.", "Copy copies the message's rendered text. Edit (outgoing) opens the message inline: Enter or Save calls onEdit with the new text, Escape cancels.", "For markdown replies, pass <Markdown>{reply}</Markdown> as the content."],
    render: (p) => <ChatDemo p={p} />,
    code: (p) => `const messages: ChatMessage[] = [\n  { id: "1", direction: "outgoing", name: "You", avatar: <Avatar size="sm" name="You" />, time: new Date(), content: "Why does my pour-over taste sour?" },\n  {\n    id: "2", direction: "incoming", name: "Barista bot", avatar: <Avatar size="sm" name="Barista bot" />, time: new Date(),\n    content: <>Sour usually means under-extraction <Cite title="Extraction basics" />.</>,\n    citations: [{ title: "Extraction basics", source: "baristahustle.com" }],\n    // or content: <Markdown>{reply}</Markdown>\n    // mentions: ["@Ada Lovelace"] shows them as tokens in text content\n    // attachments: [{ id, type: "image" | "file", name, url?, size? }],\n    // tasks: { title, items: [{ id, label, status: "done" | "active" | "pending" }] },\n  },\n];\n\n` + jsx("Chat", { messages: "{messages}", groupMessages: bool(p.groupMessages) ? undefined : "{false}", hideAvatars: !bool(p.avatars), hideNames: !bool(p.names), hideTime: !bool(p.time), hideActions: !bool(p.actions), hideReactions: !bool(p.reactions), dateTitles: bool(p.dateTitles), onReact: bool(p.reactions) ? "{(message, emoji) => toggleReaction(message.id, emoji)}" : undefined, namePosition: p.namePosition === "bottom" ? q("bottom") : undefined, typing: bool(p.typing), onEdit: "{(message, text) => update(message.id, text)}", onSend: bool(p.composer) ? "{(text, attachments, mentions) => send({ content: text, attachments, mentions })}" : undefined, mentions: bool(p.composer) ? '{[{ trigger: "@", items: people }]}' : undefined, maxHeight: "{320}" }),
    extraProps: [{ name: "grow", type: "boolean", description: "Fill the container height; messages take the remaining space and scroll." }, { name: "messages", type: "ChatMessage[]", description: "id, direction ('incoming' | 'outgoing'), content (ReactNode), plus any Message option: avatar?, name?, variant?, time?, attachments?, citations?, tasks?, mentions?, actions?." }, { name: "onSend", type: "(text: string, attachments: AttachmentData[], mentions: string[]) => void", description: "Trimmed text, the draft attachments and the mentions picked in the text when the composer submits. Store mentions on the message to show them as tokens. Also renders the composer." }, { name: "onCopy / onRetry", type: "(message: ChatMessage) => void", description: "Default hover actions. Without onCopy, Copy copies the rendered text." }, { name: "onFeedback", type: "(message: ChatMessage, value: \"up\" | \"down\" | null) => void", description: "Thumbs up and down (Feedback xs) next to Copy on incoming messages. Store it in the message's feedback; a given rating stays visible." }, { name: "onEdit", type: "(message: ChatMessage, text: string) => void", description: "Save from the inline editor; update the message content." }, { name: "groupMessages", type: "boolean", default: "true", description: "Consecutive messages from the same sender show the name and avatar once." }, { name: "onReact", type: "(message: ChatMessage, emoji: string) => void", description: "Toggle your reaction on a message: from a chip, or the add-reaction button in the hover actions. Update the message's reactions." }, { name: "dateTitles", type: "boolean", description: "A Divider titled Today, Yesterday, a weekday (last week) or a full date before each message that starts a new day, from its time. Grouping restarts after it." }, { name: "hideActions / hideTime / hideNames / hideAvatars / hideReactions", type: "boolean", description: "Turn that part off for every message. hideActions keeps the add-reaction button; hideReactions removes reactions entirely." }, { name: "namePosition / variant", type: "Message options", description: "Defaults for every message; a message's own value wins." }, { name: "onAttach / onDictate", type: "() => void", description: "Composer attach and dictate buttons; onRecord is a deprecated alias." }, { name: "onFiles", type: "(files: File[]) => void", description: "Files dropped on the composer." }, { name: "mentions", type: "{ trigger, items, onSelect?, token? }[]", description: "Suggestion menus in the composer, e.g. people on @ and commands on /. See Composer." }, { name: "panel", type: "ReactNode", description: "Content between the messages and the composer, e.g. a Questionnaire." }],
    cssBlocks: ["Chat", "Message", "Reactions", "Citations"], related: ["message", "markdown", "composer", "citations", "task-list", "questionnaire"],
  },
  {
    slug: "citations", name: "Citations", group: "Conversation", description: "Inline Cite markers numbered by a CSS counter, and a collapsible source list.",
    controls: { defaultOpen: { type: "boolean" } },
    extraProps: [{"name": "items", "type": "{ title, source?, url? }[]", "description": "In reading order, matching the inline Cite markers."}, {"name": "trailing", "type": "ReactNode", "description": "Content inline with the toggle."}, {"name": "Cite", "type": "{ title, url? }", "description": "Inline marker; numbered automatically."}],
    render: (p) => <div className="message stack stack--tight"><Text relaxed>Transformers scale well with data <Cite title="Attention Is All You Need" />, though attention is quadratic in sequence length <Cite title="Efficient Transformers: A Survey" />.</Text><Citations key={String(p.defaultOpen)} defaultOpen={bool(p.defaultOpen)} items={[{ title: "Attention Is All You Need", source: "arxiv.org" }, { title: "Efficient Transformers: A Survey", source: "arxiv.org" }]} /></div>,
    code: (p) => `<p>Transformers scale well <Cite title="Attention Is All You Need" />…</p>\n<Citations${p.defaultOpen ? " defaultOpen" : ""} items={[{ title: "Attention Is All You Need", source: "arxiv.org" }, …]} />`,
    cssBlocks: ["Citations"], related: ["chat"],
  },
  {
    slug: "task-list", name: "TaskList", group: "Conversation", description: "Collapsed task summary with a progress ring that expands to the checklist.",
    controls: { title: { type: "text", default: "Launch the marketing site" }, stage: { type: "select", options: ["planning", "not started", "in progress", "almost", "complete"], default: "in progress" }, defaultOpen: { type: "boolean", default: true } },
    states: [{ name: "Planning", props: { stage: "planning" } }, { name: "Not started", props: { stage: "not started" } }, { name: "In progress", props: { stage: "in progress" } }, { name: "Complete", props: { stage: "complete" } }],
    extraProps: [{"name": "tasks", "type": "{ id, label, status: \"done\" | \"active\" | \"pending\" }[]", "description": "Empty while planning."}, {"name": "open / onOpenChange", "type": "boolean / (open) => void", "description": "Controlled mode."}],
    render: (p) => { const idx = { planning: -2, "not started": -1, "in progress": 1, almost: 4, complete: 5 }[str(p.stage, "in progress")] ?? 1; const tasks = idx === -2 ? [] : ["Scaffold the project", "Build the registry", "Entitlement gating", "Stripe checkout", "Polish the landing page"].map((label, i) => ({ id: `t${i}`, label, status: (i < idx ? "done" : i === idx ? "active" : "pending") as never })); return <TaskList key={str(p.stage)} title={str(p.title)} tasks={tasks} defaultOpen={bool(p.defaultOpen)} />; },
    code: (p) => `<TaskList title="${str(p.title)}" tasks={[{ id: "t1", label: "Scaffold the project", status: "done" }, { id: "t2", label: "Build the registry", status: "active" }, …]}${p.defaultOpen ? " defaultOpen" : ""} />`,
    cssBlocks: ["Task list"], related: ["chat", "shimmer", "spinner"],
  },
  {
    slug: "questionnaire", name: "Questionnaire", group: "Conversation", description: "Step-by-step questions with single-choice answers, an Other field, and a review step.",
    controls: {},
    render: () => <Questionnaire questions={[{ id: "brewer", prompt: "Which brewer are you using?", description: "The device you made this cup with.", options: ["V60", "Kalita Wave", "Chemex"], allowOther: true }, { id: "scale", prompt: "Do you weigh the coffee?", type: "boolean" }, { id: "taste", prompt: "Which describes the cup best?", layout: "list", options: ["Sharp and sour from the first sip", "Sour at first, sweeter as it cools", "Mostly flat"] }]} onSubmit={() => {}} />,
    code: () => `const questions: Question[] = [\n  { id: "brewer", prompt: "Which brewer are you using?", options: ["V60", "Kalita Wave", "Chemex"], allowOther: true },\n  { id: "scale", prompt: "Do you weigh the coffee?", type: "boolean" },\n  { id: "taste", prompt: "Which describes the cup best?", layout: "list", options: ["Sharp and sour", "Sour then sweet", "Mostly flat"] },\n];\n\n` + jsx("Questionnaire", { questions: "{questions}", onSubmit: '{(answers) => {\n    // answers: { brewer: "V60", scale: "Yes", taste: "Sour then sweet" } keyed by question id\n    send(answers);\n  }}', onCancel: "{() => setShowQuestions(false)}" }),
    extraProps: [{ name: "questions", type: "Question[]", description: "id, prompt, description?, type ('choice' | 'boolean'), options?, allowOther?, layout ('inline' | 'list')." }, { name: "onSubmit", type: "(answers: Record<string, string>) => void", description: "Called from the review step with every answer keyed by question id." }, { name: "onCancel", type: "() => void", description: "Shows a dismiss button; called with no arguments when clicked." }, { name: "submitLabel", type: "string", default: '"Send answers"' }],
    cssBlocks: ["Questionnaire"], related: ["chat", "choice"], previewAlign: "end", previewOn: "surface",
  },
  {
    slug: "kbd", name: "Kbd", group: "Typography", description: "Keyboard keys as small keycaps, for shortcuts in menus, tooltips and help text.",
    controls: { keys: { type: "text", default: "⌘ Shift P", doc: "string[], one chip per key. Space-separated here." } },
    extraProps: [{ name: "children", type: "ReactNode", description: "A single key, when keys is not set." }],
    render: (p) => <Text as="div">Open the command palette with <Kbd keys={str(p.keys).split(" ").filter(Boolean)} /></Text>,
    code: (p) => `<Kbd keys={[${str(p.keys).split(" ").filter(Boolean).map((k) => `"${k}"`).join(", ")}]} />`,
    cssBlocks: ["Kbd"], related: ["command-palette", "list"],
  },
  /* ---------------- Docs ---------------- */
  {
    slug: "link", name: "Link", group: "Typography", description: "Inline text link. Use the .link class on an anchor, or Button with href for a button-shaped link.",
    controls: { children: { type: "text", default: "Read the brewing guide" }, href: { type: "text", default: "#" } },
    extraProps: [{"name": "href", "type": "string"}, {"name": "target / rel", "type": "string"}],
    render: (p) => <Text>See <a className="link" href={str(p.href)}>{str(p.children)}</a> for details.</Text>,
    code: (p) => `<a className="link" href="${str(p.href)}">${str(p.children)}</a>`,
    cssBlocks: ["Link"], related: ["text", "button"],
  },
  {
    slug: "code", name: "Code", group: "Typography", description: "Inline code in the secondary font on a surface chip.",
    controls: { children: { type: "text", default: "npm install" } },
    extraProps: [{"name": "children", "type": "ReactNode"}],
    render: (p) => <Text>Run <code className="code">{str(p.children)}</code> to get started.</Text>,
    code: (p) => `<code className="code">${str(p.children)}</code>`,
    cssBlocks: ["Code"], related: ["code-block"],
  },
  {
    slug: "code-block", name: "CodeBlock", group: "Docs", description: "Monospace code with light highlighting and a copy button.",
    controls: { code: { type: "text", default: '<Button variant="fill" color="primary">Save</Button>' }, language: { type: "select", options: ["tsx", "html", "css", "bash"], default: "tsx" } },
    extraProps: [{"name": "code", "type": "string"}, {"name": "language", "type": "\"tsx\" | \"html\" | \"css\" | \"bash\""}],
    render: (p) => <CodeBlock code={str(p.code)} language={opt(p.language, "tsx")} />,
    cssBlocks: ["Code block"], related: ["copy-button"],
  },
  {
    slug: "panes", name: "Panes", group: "Layout", description: "Any number of resizable panes in a row or column, with limits, collapsible panes, nesting and remembered sizes.",
    usage: ["For the shell of a desktop app: sidebar, editor and inspector. For one optional detail pane beside a page, Split is simpler.", "Each Pane takes a percentage defaultSize and pixel min and max; panes without a size share the rest.", "Dividers are keyboard separators: arrows resize (Shift for bigger steps), Home and End jump to the limits, Enter collapses a collapsible neighbor. Double-click does the same.", "Nest a vertical Panes inside a Pane for an editor over a terminal. Give it a storageKey to remember sizes and collapsed panes."],
    controls: { remember: { type: "boolean", default: true, doc: "Persist sizes under a storageKey." }, nested: { type: "boolean", default: true, doc: "A vertical Panes inside the middle pane." } },
    extraProps: [{ name: "Panes", type: "{ direction?: \"horizontal\" | \"vertical\", storageKey?, className?, children }", description: "Pane children only." }, { name: "Pane", type: "{ id?, label?, defaultSize?, min?, max?, collapsible?, collapsed?, defaultCollapsed?, onCollapsedChange?, className?, children }", description: "defaultSize in percent, min and max in pixels. label names the pane region and its separator. collapsed is controlled, for a toolbar toggle." }],
    render: (p) => <PanesDemo p={p} />,
    code: (p) => `<Panes${p.remember ? ' storageKey="editor"' : ""}>\n  <Pane id="files" label="Files" defaultSize={22} min={140} max={320} collapsible collapsed={hidden} onCollapsedChange={setHidden}>\n    <Tree items={files} />\n  </Pane>\n  <Pane id="main" label="Editor" min={200}>${p.nested ? '\n    <Panes direction="vertical">\n      <Pane id="code" min={80}><Editor /></Pane>\n      <Pane id="terminal" label="Terminal" defaultSize={35} min={60} collapsible><Terminal /></Pane>\n    </Panes>' : "\n    <Editor />"}\n  </Pane>\n  <Pane id="inspector" label="Inspector" defaultSize={26} min={160} max={360} collapsible>\n    <Inspector>…</Inspector>\n  </Pane>\n</Panes>`,
    cssBlocks: ["Panes"], related: ["split", "inspector", "title-bar"], previewOn: "surface", previewFlush: true,
  },
  {
    slug: "inspector", name: "Inspector", group: "Layout", description: "A properties panel like Figma's or Xcode's right sidebar: collapsible sections of compact label and control rows.",
    usage: ["Sections collapse and can carry actions (add, more) in their header.", "A row with two controls splits them evenly, for X and Y or W and H pairs.", "Number fields are NumberInput with size=\"sm\" hideStepper and a leading label (\"X\", \"W\") or an icon; dragging it scrubs the value.", "When a selection disagrees, pass mixed to NumberInput: the field shows a Mixed placeholder until edited. Selects take placeholder=\"Mixed\", checkboxes indeterminate."],
    controls: { mixed: { type: "boolean", doc: "Several layers selected whose values differ." } },
    states: [{ name: "One layer", props: {} }, { name: "Mixed selection", props: { mixed: true } }],
    extraProps: [{ name: "InspectorSection", type: "{ title, actions?, collapsible?, open?, defaultOpen?, onOpenChange?, children }", description: "collapsible defaults to true." }, { name: "InspectorRow", type: "{ label?, icon?, children }", description: "A DataListItem: one control is labelled by the label, several form a group sharing the width. Without a label the controls take the full width." }],
    render: (p) => <div style={{ width: "100%", maxWidth: 280 }}><InspectorDemo p={p} /></div>,
    code: (p) => `<Inspector aria-label="Properties">\n  <InspectorSection title="Frame" actions={<Button size="sm" variant="ghost" icon="more" aria-label="Frame options" />}>\n    <InspectorRow label="Position">\n      <NumberInput size="xs" hideStepper leading="X" value={x} onValueChange={setX}${p.mixed ? " mixed" : ""} />\n      <NumberInput size="xs" hideStepper leading="Y" value={y} onValueChange={setY} />\n    </InspectorRow>\n    <InspectorRow label="Rotation">\n      <NumberInput size="xs" hideStepper icon="rotateCw" aria-label="Rotation" value={r} onValueChange={setR} unit="°" />\n    </InspectorRow>\n  </InspectorSection>\n  <InspectorSection title="Layer">\n    <InspectorRow label="Blend">\n      <Select size="xs" options={blendModes}${p.mixed ? ' placeholder="Mixed"' : ""} />\n    </InspectorRow>\n  </InspectorSection>\n</Inspector>`,
    cssBlocks: ["Inspector", "Data list"], related: ["panes", "collapsible", "color-picker", "data-list"],
  },

  {
    slug: "document-tabs", name: "DocumentTabs", group: "Navigation", description: "Editor-style tabs for open documents: closable, reorderable, unsaved dots, overflow scrolling and an add button.",
    usage: ["Items are controlled: handle onClose and onReorder by updating the array, and choose the next active tab when the active one closes.", "Close with the button, a middle-click, or Delete on a focused tab. Drag to reorder, on touch after holding the tab for a moment, or Alt+Left and Alt+Right.", "A dirty tab shows a dot that becomes the close button on hover. Give each tab a title with the full path.", "Pass an id and render a TabPanel with the same tabsId for the active document."],
    controls: { closable: { type: "boolean", default: true, doc: "Pass onClose." }, reorderable: { type: "boolean", default: true, doc: "Pass onReorder." }, addButton: { type: "boolean", default: true, doc: "Pass onAdd." } },
    extraProps: [{ name: "items", type: "DocumentTab[]", description: "{ value, label, icon?, dirty?, closable?, title? }" }, { name: "value / defaultValue / onChange", type: "string / (value) => void" }, { name: "onClose", type: "(value) => void" }, { name: "onReorder", type: "(values: string[]) => void", description: "The values in their new order." }, { name: "onAdd / addLabel", type: "() => void / string", default: "\"New tab\"" }, { name: "id", type: "string", description: "Links tabs to TabPanels." }, { name: "aria-label", type: "string" }],
    render: (p) => <DocumentTabsDemo p={p} />,
    code: (p) => `<DocumentTabs\n  id="editor"\n  aria-label="Open files"\n  items={files}\n  value={active}\n  onChange={setActive}${p.closable ? "\n  onClose={closeFile}" : ""}${p.reorderable ? "\n  onReorder={(order) => setFiles(order.map(byValue))}" : ""}${p.addButton ? "\n  onAdd={newFile}" : ""}\n/>\n<TabPanel tabsId="editor" value={active}>…</TabPanel>`,
    cssBlocks: ["Document tabs"], related: ["tabs", "panes", "title-bar"],
  },
  {
    slug: "menu-bar", name: "MenuBar", group: "Navigation", description: "An in-window application menu (File, Edit, View) for apps that skip the native OS menu. Fits in a TitleBar.",
    usage: ["Each menu is a Dropdown: ListItems, ListDividers and SubMenus, with shortcuts as a trailing Kbd. Shortcuts are shown, not bound.", "One Tab stop: Left and Right move between titles, Down, Enter or Space open a menu, and Left and Right inside an open menu switch to the next one.", "With a menu open, hovering another title switches to it.", "Put it in the TitleBar's leading slot; on macOS with the native menu, leave it out."],
    controls: { titleBar: { type: "boolean", default: true, doc: "Inside a TitleBar." } },
    extraProps: [{ name: "menus", type: "MenuBarMenu[]", description: "{ label, children, disabled? }" }, { name: "aria-label", type: "string" }],
    render: (p) => {
      const bar = <MenuBar aria-label="Application" menus={appMenus} />;
      return <div style={{ width: "100%" }}>{bool(p.titleBar) ? <TitleBar leading={bar} title="Quarterly report" /> : <div style={{ padding: "var(--space-2)" }}>{bar}</div>}</div>;
    },
    code: (p) => `${p.titleBar ? "<TitleBar title=\"Quarterly report\" leading={\n  " : ""}<MenuBar aria-label="Application" menus={[\n    { label: "File", children: <>\n      <ListItem label="New file" trailing={<Kbd keys={["⌘", "N"]} />} onClick={newFile} />\n      <SubMenu label="Open recent">…</SubMenu>\n      <ListDivider />\n      <ListItem label="Save" trailing={<Kbd keys={["⌘", "S"]} />} onClick={save} />\n    </> },\n    { label: "Edit", children: <>…</> },\n  ]} />${p.titleBar ? "\n} />" : ""}`,
    cssBlocks: ["Menu bar", "Dropdown", "Submenu"], related: ["title-bar", "dropdown", "kbd"], previewOn: "surface", previewFlush: true, previewAlign: "start",

  },
  /* ---------------- Added: skeleton, breadcrumbs, pagination, number input, dates ---------------- */
  {
    slug: "infinite-scroll", name: "InfiniteScroll", group: "Data", description: "Loads more as you near the end of a list, in the page or any scrolling container, with a loader and an end message.",
    usage: ["Wrap the items. onLoadMore runs when the end is within threshold of view; return a promise and the loader shows until it settles.", "Set hasMore to false when there is nothing left; end shows instead of the loader.", "If the first page doesn't fill the space it keeps loading until it does.", "Hundreds or a few thousand items are fine as they are. Past that, see the virtualization note in USAGE.md."],
    controls: { end: { type: "boolean", default: true, doc: "An end message once all 60 are loaded." } },
    extraProps: [{ name: "onLoadMore", type: "() => void | Promise", description: "Fetch the next page and append it." }, { name: "hasMore", type: "boolean" }, { name: "loading", type: "boolean", description: "Loading from outside, e.g. a query's isFetching." }, { name: "loader", type: "ReactNode", default: "<Spinner />" }, { name: "end", type: "ReactNode", description: "Shown when hasMore is false." }, { name: "threshold", type: "string", default: "200px", description: "How far before the end to start loading." }],
    render: (p) => <InfiniteScrollDemo p={p} />,
    code: () => `<InfiniteScroll hasMore={page.hasMore} onLoadMore={() => fetchNextPage()} end="You're all caught up">\n  <List>{items.map((item) => <ListItem key={item.id} label={item.title} />)}</List>\n</InfiniteScroll>`,
    cssBlocks: ["Infinite scroll"], related: ["list", "skeleton", "pagination"],
  },
  {
    slug: "skeleton", name: "Skeleton", group: "Status", description: "Grey placeholders in the shape of the content that is loading: lines of text, a circle for an avatar, a block for an image or card.",
    usage: ["Mirror the layout that will load so nothing jumps when it arrives; use a Spinner or Progress for actions instead.", "Skeletons are hidden from screen readers. Put aria-busy=\"true\" on the region while it loads.", "The sweep stops under prefers-reduced-motion; animate={false} keeps it still everywhere."],
    controls: { example: { type: "select", options: ["profile", "card", "single"], default: "profile", doc: "Docs only: a composed example or one Skeleton." }, shape: { type: "select", options: ["text", "circle", "rect"], default: "text" }, lines: { type: "number", default: 3, min: 1, max: 6 }, animate: { type: "boolean", default: true } },
    states: [{ name: "Profile row", props: {} }, { name: "Card", props: { example: "card" } }, { name: "Paragraph", props: { example: "single", lines: 4 } }, { name: "Still", props: { example: "card", animate: false } }],
    extraProps: [{ name: "width / height", type: "number | string", description: "Size; text and rect fill the container, circle defaults to --avatar-size." }],
    render: (p) => {
      const a = bool(p.animate);
      if (p.example === "single") return <div style={{ width: "100%", maxWidth: 320, display: "flex", justifyContent: "center" }}><Skeleton shape={opt(p.shape, "text")} lines={num(p.lines, 3)} animate={a} height={p.shape === "rect" ? 120 : undefined} /></div>;
      if (p.example === "card") return <Card style={{ width: "100%", maxWidth: 280 }} aria-busy="true"><div className="stack"><Skeleton shape="rect" height={120} animate={a} /><Skeleton lines={num(p.lines, 3)} animate={a} /></div></Card>;
      return <div aria-busy="true" style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", width: "100%", maxWidth: 320 }}><Skeleton shape="circle" animate={a} /><div style={{ flex: 1 }}><Skeleton lines={Math.min(num(p.lines, 3), 2)} animate={a} /></div></div>;
    },
    code: (p) => p.example === "single" ? jsx("Skeleton", { shape: p.shape !== "text" ? q(str(p.shape)) : undefined, lines: p.shape === "text" && num(p.lines, 3) > 1 ? `{${num(p.lines, 3)}}` : undefined, height: p.shape === "rect" ? "{120}" : undefined, animate: p.animate ? undefined : "{false}" }) : p.example === "card" ? `<Card aria-busy="true">\n  <Skeleton shape="rect" height={120} />\n  <Skeleton lines={${num(p.lines, 3)}} />\n</Card>` : `<div className="row" aria-busy="true">\n  <Skeleton shape="circle" />\n  <Skeleton lines={2} />\n</div>`,
    cssBlocks: ["Skeleton"], related: ["shimmer", "spinner", "progress"],
  },
  {
    slug: "breadcrumbs", name: "Breadcrumbs", group: "Navigation", description: "Where the current page sits in a hierarchy. Long paths fold their middle into a menu.",
    usage: ["The last item is the current page: plain text with aria-current=\"page\".", "Ancestors are links (href) or buttons (onClick). An item with neither is plain text.", "Above maxItems the first item and the last (maxItems − 2) stay; the rest go in a Dropdown."],
    controls: { count: { type: "number", default: 6, min: 2, max: 6, doc: "Docs only: number of items." }, maxItems: { type: "number", default: 4, min: 3, max: 6 }, icons: { type: "boolean", default: true, doc: "Icon on the first item." }, separator: { type: "select", options: ["chevron", "slash"], default: "chevron", tsType: "\"chevron\" | \"slash\" | ReactNode" } },
    states: [{ name: "Collapsed", props: {} }, { name: "Short", props: { count: 3 } }, { name: "Expanded", props: { maxItems: 6 } }, { name: "Slashes", props: { separator: "slash" } }],
    extraProps: [{ name: "items", type: "Crumb[]", description: "{ label, href?, onClick?, icon? }" }, { name: "aria-label", type: "string", default: "\"Breadcrumb\"" }],
    render: (p) => <Breadcrumbs items={crumbs.slice(crumbs.length - num(p.count, 6)).map((c, i) => ({ ...c, icon: i === 0 && bool(p.icons) ? (c.icon ?? "folder") : undefined }))} maxItems={num(p.maxItems, 4)} separator={opt(p.separator, "chevron")} />,
    code: (p) => `<Breadcrumbs${num(p.maxItems, 4) !== 4 ? ` maxItems={${num(p.maxItems, 4)}}` : ""}${p.separator === "slash" ? ` separator="slash"` : ""}\n  items={[\n${crumbs.slice(crumbs.length - num(p.count, 6)).map((c, i) => `    { label: "${c.label}"${i === num(p.count, 6) - 1 ? "" : `, href: "/${c.label.toLowerCase()}"`}${i === 0 && p.icons ? `, icon: "${c.icon ?? "folder"}"` : ""} },`).join("\n")}\n  ]}\n/>`,
    cssBlocks: ["Breadcrumbs"], related: ["dropdown", "side-nav", "tabs"],
  },
  {
    slug: "pagination", name: "Pagination", group: "Navigation", description: "Move through pages of results: previous and next with page numbers, or a compact “1–20 of 340”.",
    usage: ["Controlled: pass page and onPageChange. Pass href instead to render links.", "Give total and pageSize, or pageCount when the total is unknown.", "The compact variant suits tables and narrow panels."],
    controls: { variant: { type: "select", options: ["full", "compact"], default: "full" }, total: { type: "number", default: 340, min: 0, max: 5000, step: 20 }, siblings: { type: "number", default: 1, min: 0, max: 3, doc: "Pages either side of the current one." }, size: { type: "select", options: ["sm", "md"], default: "sm" } },
    states: [{ name: "Full", props: {} }, { name: "Compact", props: { variant: "compact" } }, { name: "Few pages", props: { total: 90 } }],
    extraProps: [{ name: "page / onPageChange", type: "number / (page) => void", description: "Current page, from 1." }, { name: "pageCount", type: "number" }, { name: "pageSize", type: "number", default: "20" }, { name: "href", type: "(page) => string", description: "Render pages as links." }, { name: "aria-label", type: "string", default: "\"Pagination\"" }],
    render: (p) => <PaginationDemo key={`${p.total}`} p={p} />,
    code: (p) => jsx("Pagination", { page: "{page}", onPageChange: "{setPage}", total: `{${num(p.total, 340)}}`, variant: p.variant === "compact" ? q("compact") : undefined, siblings: num(p.siblings, 1) !== 1 ? `{${num(p.siblings, 1)}}` : undefined, size: p.size === "sm" ? q("sm") : undefined }),
    cssBlocks: ["Pagination"], related: ["table", "button-group"],
  },
  {
    slug: "avatar-input", name: "AvatarInput", group: "Inputs", description: "An avatar with a + at its corner that picks an image file, shows it at once and hands you the file to upload.",
    usage: ["For a profile photo or a team logo. onChange gets the File to upload and a local preview URL.", "Pass value with the uploaded URL once saved, or leave it out to keep showing the picked file.", "The + becomes a pencil once there is an image."],
    controls: { size: { type: "select", options: ["md", "lg", "xl", "2xl"], default: "xl" }, shape: { type: "select", options: ["circle", "rounded", "square"], default: "circle" }, placeholderIcon: { type: "select", options: ["user", "building2", "image", "camera"], default: "user", doc: "Icon in the empty placeholder." }, crop: { type: "boolean", doc: "Crop the picked image in a dialog first; onChange then gets the cropped file." } },
    states: [{ name: "Empty", props: {} }, { name: "With photo", props: { photo: true } }, { name: "With crop", props: { photo: true, crop: true } }, { name: "Team logo", props: { shape: "square", placeholderIcon: "building2" } }],
    extraProps: [{ name: "value / defaultValue", type: "string", description: "Image URL." }, { name: "onChange", type: "(file: File, previewUrl: string) => void", description: "Upload the file here." }, { name: "accept", type: "string", default: "image/*" }, { name: "name", type: "string", default: "Photo", description: "Accessible name, e.g. Profile photo." }, { name: "disabled", type: "boolean" }],
    render: (p) => <AvatarInput key={String(p.photo)} name="Profile photo" defaultValue={p.photo ? "/images/pug.jpg" : undefined} size={opt(p.size, "xl")} shape={opt(p.shape, "circle")} placeholderIcon={opt(p.placeholderIcon, "user") as never} crop={bool(p.crop)} onChange={(file) => toast(`Uploading ${file.name}`)} />,
    code: (p) => jsx("AvatarInput", { name: q("Profile photo"), size: p.size === "xl" ? undefined : q(str(p.size)), shape: p.shape === "square" ? q("square") : undefined, placeholderIcon: p.placeholderIcon === "user" ? undefined : q(str(p.placeholderIcon)), crop: bool(p.crop), value: "{user.photoUrl}", onChange: "{(file) => upload(file)}" }),
    cssBlocks: ["Avatar input"], related: ["avatar", "emoji-input", "image-cropper"],
  },
  {
    slug: "image-cropper", name: "ImageCropper", group: "Inputs", description: "Crop a photo before uploading it: the frame stays put while the image pans and zooms under it.",
    usage: ["Pass the picked file as an object URL in src. onChange gives the crop in source-image pixels; keep the last one and pass it to cropImage when the person saves.", "cropImage(src, area, { type, quality, size }) draws the crop and resolves to a Blob to upload. size is the width of the result, e.g. 256 for an avatar. It makes a JPEG unless you pass a type.", "Drag to pan, use the wheel or pinch to zoom around the pointer. The image always fills the frame.", "aspect=\"free\" adds handles to resize the frame. shape=\"round\" is a circle for avatars; the result is a square image to round off where it is shown.", "One Tab stop: arrow keys move the image, + and − zoom, and Shift with an arrow key resizes a free frame.", "rotation in the area is a clockwise turn to apply after cutting out x, y, width and height, if you crop on a server instead.", "AvatarInput has this built in: set crop."],
    controls: { aspect: { type: "text", default: "1:1", tsType: "number | \"free\"", doc: "Width divided by height. Here, type a ratio such as 3:2, 1.91:1 or 4:5, or free." }, shape: { type: "select", options: ["rect", "round"], default: "rect", doc: "round is always 1:1." }, maxZoom: { type: "number", default: 3, min: 1, max: 10, step: 0.5 }, rotatable: { type: "boolean", doc: "Button that turns the image 90°." }, hideZoom: { type: "boolean", doc: "Hide the zoom slider." }, modal: { type: "boolean", doc: "Docs only: crop in a Modal." }, rtl: { type: "boolean", doc: "Docs only: render in a dir=\"rtl\" container." } },
    states: [{ name: "Avatar", props: { shape: "round", rotatable: true }, description: "Choose a photo of your own or drop one on the cropper. The avatars show the result live." }, { name: "Cover", props: { aspect: "16:9", rotatable: true }, description: "Pick a preset or type any ratio." }, { name: "Free crop", props: { aspect: "free", rotatable: true }, description: "Drag the corners and edges, or press Shift with the arrow keys." }, { name: "In a modal", props: { aspect: "16:9", rotatable: true, modal: true }, description: "Choosing a photo opens the cropper; Save shows the file cropImage made." }],
    extraProps: [{ name: "src", type: "string", description: "Image or object URL. A new one starts over." }, { name: "onChange", type: "(area: CropArea) => void", description: "{ x, y, width, height, rotation } in source-image pixels, on load and on every change." }, { name: "zoom / defaultZoom / onZoomChange", type: "number / (zoom) => void", default: "1", description: "1 is the smallest size that fills the frame." }, { name: "position / defaultPosition / onPositionChange", type: "{ x, y } / (position) => void", default: "{ x: 0.5, y: 0.5 }", description: "Center of the crop in the source image, 0 to 1 each way." }, { name: "minZoom", type: "number", default: "1" }, { name: "aria-label", type: "string", default: "\"Crop image\"" }],
    render: (p) => <ImageCropperDemo p={p} />,
    code: (p) => {
      const aspect = parseAspect(str(p.aspect));
      const [w, h] = str(p.aspect).split(/[:/x×]/).map((n) => n.trim());
      const cropper = jsx("ImageCropper", { src: "{url}", aspect: p.shape === "round" || !aspect || aspect === 1 ? undefined : aspect === "free" ? q("free") : `{${h ? `${w} / ${h}` : w}}`, shape: p.shape === "round" ? q("round") : undefined, maxZoom: num(p.maxZoom, 3) !== 3 ? `{${num(p.maxZoom, 3)}}` : undefined, rotatable: bool(p.rotatable), hideZoom: bool(p.hideZoom), onChange: "{setArea}" });
      return `const save = async () => upload(await cropImage(url, area${p.shape === "round" ? ", { size: 256 }" : ""}));\n\n${p.modal ? `<Modal open={!!url} onClose={close} dismissible={false} title="Crop photo" footer={<Button onClick={save}>Save</Button>}>\n${cropper.split("\n").map((l) => `  ${l}`).join("\n")}\n</Modal>` : cropper}`;
    },
    cssBlocks: ["ImageCropper"], related: ["avatar-input", "drop-zone", "image-viewer", "slider"],
  },
  {
    slug: "emoji-input", name: "EmojiInput", group: "Inputs", description: "An avatar with a + at its corner that opens an EmojiPicker, for a project or workspace icon.",
    usage: ["Same look as AvatarInput; picking an emoji shows it and calls onChange.", "Show the chosen emoji elsewhere with <Avatar emoji=… />."],
    controls: { size: { type: "select", options: ["md", "lg", "xl", "2xl"], default: "xl" }, shape: { type: "select", options: ["circle", "rounded", "square"], default: "square" } },
    states: [{ name: "Empty", props: {} }, { name: "Chosen", props: { chosen: true } }],
    extraProps: [{ name: "value / defaultValue", type: "string", description: "The emoji." }, { name: "onChange", type: "(emoji: string) => void" }, { name: "placeholderIcon", type: "IconName", default: "smilePlus" }, { name: "name", type: "string", default: "Icon", description: "Accessible name, e.g. Project icon." }, { name: "disabled", type: "boolean" }],
    render: (p) => <EmojiInput key={String(p.chosen)} name="Project icon" defaultValue={p.chosen ? "🚀" : undefined} size={opt(p.size, "xl")} shape={opt(p.shape, "square")} onChange={(e) => toast(`Project icon set to ${e}`)} />,
    code: (p) => jsx("EmojiInput", { name: q("Project icon"), size: p.size === "xl" ? undefined : q(str(p.size)), shape: p.shape === "circle" ? undefined : q("square"), value: "{project.icon}", onChange: "{(emoji) => save(emoji)}" }),
    cssBlocks: ["Avatar input"], related: ["avatar", "avatar-input", "emoji-picker"],
  },
  {
    slug: "number-input", name: "NumberInput", group: "Inputs", description: "A number field with − and + buttons, arrow-key stepping, bounds and an optional unit.",
    usage: ["ArrowUp/Down step, PageUp/Down take ten steps, Home/End jump to min and max.", "Typing is free; the value is clamped to min and max and rounded to the step's decimals on blur or Enter.", "The buttons stay out of the tab order, as in Base UI's NumberField; the input is the spinbutton.", "Set focusableStepper where people mostly press the buttons, like a cart: they join the tab order, keep focus at min and max, and the new value is announced. Clicking one still leaves focus where it was, so a phone's keyboard stays closed.", "itemLabel names the buttons and the field after what is counted, so several in a list can be told apart. For a quantity that starts at 0, use QuantityStepper."],
    controls: { label: { type: "text", default: "Seats" }, min: { type: "number", default: 1 }, max: { type: "number", default: 50 }, step: { type: "number", default: 1, min: 0.01, step: 0.5 }, unit: { type: "text", default: "" }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, hideStepper: { type: "boolean", doc: "Leaves the buttons out. Wins over focusableStepper and itemLabel." }, focusableStepper: { type: "boolean", doc: "Puts − and + in the tab order and announces the value they set." }, itemLabel: { type: "text", default: "", doc: "\"Add one Chicken bowl\" instead of \"Increase\"." }, disabled: { type: "boolean" } },
    states: [{ name: "Seats", props: {} }, { name: "Cart", props: { label: "", min: 1, max: 12, focusableStepper: true, itemLabel: "Chicken bowl" }, description: "Buttons the keyboard can reach, named after the item." }, { name: "Weight", props: { label: "Weight", min: 0, max: 500, step: 0.5, unit: "kg" } }, { name: "Percent", props: { label: "Discount", min: 0, max: 100, step: 5, unit: "%" } }],
    extraProps: [{ name: "value / defaultValue / onValueChange", type: "number | null / (value) => void" }, { name: "largeStep", type: "number", default: "step × 10", description: "Shift+Arrow and PageUp/PageDown step by it." }, { name: "leading / icon", type: "ReactNode / IconType", description: "Short label or icon at the start inside the field (\"X\", \"W\"). Dragging it sideways scrubs the value." }, { name: "mixed", type: "boolean", description: "Several selected objects disagree: empty field with a Mixed placeholder until edited." }],
    render: (p) => <Field label={str(p.label) || undefined}><NumberInput key={`${p.min}-${p.max}-${p.step}`} defaultValue={num(p.min, 0) > 10 ? num(p.min, 0) : Math.min(10, num(p.max, 50))} min={num(p.min, 0)} max={num(p.max, 50)} step={num(p.step, 1)} unit={str(p.unit) || undefined} size={opt(p.size, "md")} hideStepper={bool(p.hideStepper)} focusableStepper={bool(p.focusableStepper)} itemLabel={str(p.itemLabel) || undefined} disabled={bool(p.disabled)} aria-label={str(p.label) || str(p.itemLabel) ? undefined : "Value"} /></Field>,
    code: (p) => {
      const input = jsx("NumberInput", { defaultValue: "{10}", min: `{${num(p.min, 0)}}`, max: `{${num(p.max, 50)}}`, step: num(p.step, 1) !== 1 ? `{${num(p.step, 1)}}` : undefined, unit: p.unit ? q(str(p.unit)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, hideStepper: bool(p.hideStepper), focusableStepper: bool(p.focusableStepper), itemLabel: p.itemLabel ? q(str(p.itemLabel)) : undefined, disabled: bool(p.disabled) }, undefined, p.label ? 1 : 0);
      return p.label ? `<Field label="${str(p.label)}">\n${input}\n</Field>` : input;
    },
    cssBlocks: ["Number input", "Input"], related: ["quantity-stepper", "input", "slider", "button-group"],
  },
  {
    slug: "quantity-stepper", name: "QuantityStepper", group: "Inputs", description: "How many of something to buy: an Add button at 0, then − 2 + in the same space.",
    usage: ["Pressing Add sets 1. Going back to 0, with − or by typing it, brings Add back; an emptied field returns to the last value.", "itemLabel is required, since a page usually has many of these: the buttons read \"Add Chicken bowl\", \"Add one Chicken bowl\" and \"Remove one Chicken bowl\".", "Both states are --quantity-stepper-width wide, or as wide as the container with block, so nothing around it moves.", "When the row has its own remove button, like in a cart, use NumberInput with focusableStepper and min={1} instead."],
    controls: { itemLabel: { type: "text", default: "Chicken bowl", doc: "What is being counted. Required." }, defaultValue: { type: "number", default: 0, min: 0, max: 99 }, max: { type: "number", default: 12, min: 0 }, size: { type: "select", options: SIZES, default: "md" }, addLabel: { type: "text", default: "", doc: "Text of the button at 0. Defaults to Add, or the LocaleProvider's word for it." }, disabled: { type: "boolean" }, block: { type: "boolean", doc: "Fill the container's width." } },
    states: [{ name: "Empty", props: {} }, { name: "With a quantity", props: { defaultValue: 2 } }, { name: "At the maximum", props: { defaultValue: 12 }, description: "+ looks disabled but keeps focus." }, { name: "Block", props: { defaultValue: 1, block: true } }],
    extraProps: [{ name: "value / onValueChange", type: "number / (value: number) => void" }, { name: "className", type: "string" }],
    render: (p) => <div style={bool(p.block) ? { width: "100%", maxWidth: 260 } : undefined}><QuantityStepper key={`${p.defaultValue}-${p.max}`} itemLabel={str(p.itemLabel)} defaultValue={num(p.defaultValue, 0)} max={num(p.max, 12)} size={opt(p.size, "md")} addLabel={str(p.addLabel) || undefined} disabled={bool(p.disabled)} block={bool(p.block)} /></div>,
    code: (p) => jsx("QuantityStepper", { itemLabel: q(str(p.itemLabel)), value: "{qty}", onValueChange: "{setQty}", max: `{${num(p.max, 12)}}`, size: p.size !== "md" ? q(str(p.size)) : undefined, addLabel: p.addLabel ? q(str(p.addLabel)) : undefined, disabled: bool(p.disabled), block: bool(p.block) }),
    cssBlocks: ["Quantity stepper", "Number input"], related: ["product-card", "number-input", "button", "card"],
  },
  {
    slug: "calendar", name: "Calendar", group: "Inputs", description: "A month grid for picking a date or a range, with the full date-grid keyboard pattern and locale-aware names and week start.",
    usage: ["Arrows move by day and week, Home/End to the week's ends, PageUp/PageDown by month (Shift for a year). Enter or Space picks.", "Click the month or year in the header to jump to another from a grid; Escape goes back to the days.", "In range mode the first pick sets the start, the second the end; Escape cancels a half-picked range.", "Use min/max for bounds and isDateDisabled for single unavailable days. Uses Date and Intl only.", "Return a string from isDateDisabled to say why a day is unavailable. It shows as a tooltip on hover and keyboard focus, and for a moment after a tap. Days outside min and max can have a reason too, but the arrow keys stop at min and max: leave those out when keyboard users must be able to reach the reason.", "today marks another day than the browser's, e.g. today={todayIn(\"Europe/Lisbon\")} for a shop that opens there. todayIn works for min too."],
    controls: { range: { type: "boolean" }, months: { type: "number", default: 1, min: 1, max: 3 }, locale: { type: "select", options: LOCALES, default: "", doc: "Defaults to the browser's." }, weekStartsOn: { type: "select", options: ["", "0", "1", "6"], default: "", doc: "0 is Sunday. Defaults to the locale's." }, disableWeekends: { type: "boolean", doc: "isDateDisabled={(d) => d.getDay() % 6 === 0}" }, reasons: { type: "boolean", doc: "Docs only: isDateDisabled returns why weekends are unavailable." }, today: { type: "select", options: ["", "Pacific/Kiritimati", "Pacific/Pago_Pago"], default: "", tsType: "Date", doc: "The day marked as today. Here: todayIn(zone)." }, future: { type: "boolean", doc: "min={today}" }, rtl: { type: "boolean", doc: "Docs only: render in a dir=\"rtl\" container." } },
    states: [{ name: "Single", props: {} }, { name: "Range", props: { range: true, months: 2 } }, { name: "Bookings", props: { future: true, disableWeekends: true } }, { name: "With reasons", props: { reasons: true } }, { name: "Arabic, RTL", props: { locale: "ar-EG", rtl: true } }],
    extraProps: [{ name: "value / defaultValue / onChange", type: "Date / (date) => void, or DateRange / (range) => void with range" }, { name: "month / defaultMonth / onMonthChange", type: "Date", description: "First visible month." }, { name: "min / max", type: "Date" }, { name: "isDateDisabled", type: "(date) => boolean | string", description: "A string disables the day and is the reason; true disables it without one." }, { name: "todayIn", type: "(timeZone: string) => Date", description: "Exported: today in a time zone, as local midnight." }, { name: "autoFocus", type: "boolean", description: "Focus the selected day on mount." }],
    render: (p) => {
      const common = { months: num(p.months, 1), locale: str(p.locale) || undefined, weekStartsOn: weekStart(p.weekStartsOn), isDateDisabled: bool(p.reasons) ? closed : bool(p.disableWeekends) ? weekend : undefined, today: p.today ? todayIn(str(p.today)) : undefined, min: bool(p.future) ? today() : undefined };
      const key = JSON.stringify(p);
      return <div dir={bool(p.rtl) ? "rtl" : undefined} style={{ display: "flex", justifyContent: "center" }}>{bool(p.range) ? <Calendar key={key} range {...common} /> : <Calendar key={key} {...common} defaultValue={today()} />}</div>;
    },
    code: (p) => jsx("Calendar", { range: bool(p.range), months: num(p.months, 1) > 1 ? `{${num(p.months, 1)}}` : undefined, value: "{value}", onChange: "{setValue}", locale: p.locale ? q(str(p.locale)) : undefined, weekStartsOn: p.weekStartsOn ? `{${str(p.weekStartsOn)}}` : undefined, min: p.future ? "{new Date()}" : undefined, isDateDisabled: p.reasons ? `{(d) => d.getDay() === 0 && "Closed on Sundays"}` : p.disableWeekends ? "{(d) => d.getDay() % 6 === 0}" : undefined, today: p.today ? `{todayIn("${str(p.today)}")}` : undefined }),
    cssBlocks: ["Calendar"], related: ["date-picker", "date-range-picker"],
  },
  {
    slug: "event-calendar", name: "EventCalendar", group: "Data", description: "Events by month, week or day, for scheduling and booking. Click an event to open it, or click or drag over empty days or times to create one.",
    usage: ["Pass events with a start and an end; the end is exclusive, so an all-day event on Friday ends on Saturday at midnight. A longer event shows on each of its days.", "view and date work controlled or uncontrolled. date is the current day: the period around it is shown, and onDateChange also fires as arrow keys move it.", "onSlotClick gets the day at midnight in month view and the all-day row, and the start of the half hour in week and day view.", "onRangeSelect gets { start, end, allDay } from dragging: half hours within a day in week and day view, whole days in month view and the all-day row, where end is midnight after the last day. Without onSlotClick, a click selects that one slot or day. On touch, press briefly before dragging, so scrolling still works; Escape cancels.", "renderEventPopover puts a popover on the events: clicking one opens it, and Escape, a click outside or the close it receives closes it, with focus back on the event. Set openEventId to open it from code, for example on an event onRangeSelect just added.", "renderEvent replaces the title and time inside an event, with your own data typed: CalendarEvent<Meeting> has data?: Meeting. info says where it is drawn: { view, allDay, compact }, compact being a chip or less than an hour. Content has the full height, so margin-top: auto pins a button to the bottom. Buttons and links in it work on their own; anywhere else opens the event. For cards with more in them, raise --event-calendar-hour-height.", "Each view is one Tab stop: arrows move by day (and by half hour in week and day view), Home and End to the week's ends, PageUp and PageDown by period. Enter picks the day or slot, Shift+Arrow then Enter a range (Escape clears it), and Tab goes on to that day's events.", "Events outside hours, and timed ones of a day or longer, are listed in the all-day row so nothing goes missing.", "It renders in the browser only: times are in the reader's time zone. To pick a date, use Calendar or DatePicker."],
    controls: { view: { type: "select", options: ["month", "week", "day"], default: "month" }, addOnClick: { type: "boolean", doc: "Docs only: onRangeSelect adds an event and renderEventPopover shows a form to edit it." }, customCards: { type: "boolean", doc: "Docs only: renderEvent draws meetings from event.data." }, start: { type: "number", default: 7, min: 0, max: 12, doc: "Docs only: hours.start." }, end: { type: "number", default: 20, min: 13, max: 24, doc: "Docs only: hours.end." }, weekStartsOn: { type: "select", options: ["", "0", "1"], default: "", tsType: "0 | 1", doc: "0 is Sunday. Defaults to the locale's." }, weekends: { type: "select", options: ["show", "shade", "hide"], default: "show", doc: "Month and week view: weekend days like any other, on the surface color, or left out. Uses the locale's weekend." }, locale: { type: "select", options: LOCALES, default: "", tsType: "string", doc: "Defaults to the browser's." }, rtl: { type: "boolean", doc: "Docs only: render in a dir=\"rtl\" container." } },
    states: [{ name: "Month", props: {} }, { name: "Week", props: { view: "week" } }, { name: "Day", props: { view: "day" } }, { name: "Click or drag to add", props: { view: "week", addOnClick: true }, description: "Click an empty slot or drag over several, here or in the all-day row, to add an event and fill in its details. Closing without a title removes it. Click an event to edit it." }, { name: "Custom cards", props: { view: "week", customCards: true, start: 8, end: 14 }, description: "renderEvent shows the icon, attendees and Join button in event.data. Short events keep to the title and time." }, { name: "Work week", props: { view: "week", weekends: "hide" }, description: "Weekends left out; arrow keys skip over them." }, { name: "Shaded weekends", props: { weekends: "shade" } }],
    extraProps: [{ name: "events", type: "CalendarEvent<T>[]", description: "{ id, title, start: Date, end: Date, color?, allDay?, data?: T }. color: default, primary, success, warning or danger. data is your own, typed in the callbacks and renderEvent." }, { name: "defaultView / onViewChange", type: "CalendarView / (view) => void" }, { name: "date / defaultDate / onDateChange", type: "Date / (date) => void", default: "today" }, { name: "onEventClick", type: "(event: CalendarEvent) => void" }, { name: "onSlotClick", type: "(date: Date) => void", description: "Without it or onRangeSelect, empty days and slots are not clickable." }, { name: "onRangeSelect", type: "(range: { start: Date; end: Date; allDay: boolean }) => void", description: "Slots or days were selected by dragging, or with Shift+Arrow and Enter. The end is exclusive." }, { name: "renderEventPopover", type: "(event: CalendarEvent<T>, close: () => void) => ReactNode", description: "Content of a popover anchored to an event, opened by clicking it." }, { name: "openEventId / onOpenEventChange", type: "string | null / (id: string | null) => void", description: "The event whose popover is open; null for none. Leave out to let clicks control it." }, { name: "renderEvent", type: "(event: CalendarEvent<T>, info: { view, allDay, compact }) => ReactNode", description: "Replaces the title and time inside each event, also in the \"+N more\" list." }, { name: "hours", type: "{ start: number; end: number }", default: "{ start: 7, end: 20 }", description: "Hours shown in week and day view." }],
    render: (p) => <div dir={bool(p.rtl) ? "rtl" : undefined} style={{ width: "100%" }}><EventCalendarDemo key={JSON.stringify(p)} p={p} /></div>,
    code: (p) => jsx("EventCalendar", { events: "{events}", view: "{view}", onViewChange: "{setView}", onEventClick: p.addOnClick ? undefined : "{(event) => open(event.id)}", onRangeSelect: p.addOnClick ? "{(range) => setOpenId(addEvent({ title: \"\", ...range }).id)}" : undefined, openEventId: p.addOnClick ? "{openId}" : undefined, onOpenEventChange: p.addOnClick ? "{setOpenId}" : undefined, renderEventPopover: p.addOnClick ? "{(event, close) => <EventForm event={event} onDone={close} />}" : undefined, renderEvent: p.customCards ? "{(event, info) => <MeetingCard title={event.title} meeting={event.data} compact={info.compact} />}" : undefined, hours: num(p.start, 7) !== 7 || num(p.end, 20) !== 20 ? `{{ start: ${num(p.start, 7)}, end: ${num(p.end, 20)} }}` : undefined, weekStartsOn: p.weekStartsOn ? `{${str(p.weekStartsOn)}}` : undefined, weekends: p.weekends && p.weekends !== "show" ? q(str(p.weekends)) : undefined, locale: p.locale ? q(str(p.locale)) : undefined }),
    cssBlocks: ["Event calendar"], related: ["calendar", "date-picker", "popover", "segmented"],
  },
  {
    slug: "timeline", name: "Timeline", group: "Data", description: "Items as bars on a date axis, one row each, for a roadmap, a production plan or bookings. Moving or resizing one pushes the items that depend on it.",
    usage: ["Pass items with a start and an end; the end is exclusive, so a task whose last day is Friday ends on Saturday at midnight. Without an end, an item is a milestone.", "onChange turns on editing: drag a bar to move it, or its edges to resize it, in whole days. On touch, press and hold first. Escape cancels. It gets all the items with the change applied, so onChange={setItems} is enough; the second argument has only the ones that changed, for saving.", "dependsOn draws an arrow from each of those items. When one now ends later, dependents that would start before that are pushed along, and theirs in turn. Nothing is ever pulled earlier. shiftDependents(items, changedId) does the same outside the component.", "The rows are one Tab stop: up and down arrows move between items and groups, Enter opens an item or folds a group, Alt+Left and Alt+Right move an item by a day, and with Shift they resize it.", "An item with a due day shows as late once that day has passed, or when it is planned to end after it. overdue says so without a due day.", "It renders in the browser only: days are in the reader's time zone. For events at times of day, use EventCalendar."],
    controls: { title: { type: "text", default: "Launch v2.4", tsType: "ReactNode" }, view: { type: "select", options: ["week", "3weeks", "month"], default: "3weeks", doc: "How many days fit the width: 7, 21 or 35. It scrolls to the rest." }, groups: { type: "boolean", default: true, tsType: "TimelineGroup[]", doc: "{ id, label, color? }. Collapsible headings; items without one come first." }, readOnly: { type: "boolean", doc: "Docs only: leave out onChange." }, weekStartsOn: { type: "select", options: ["", "0", "1"], default: "", tsType: "0 | 1", doc: "0 is Sunday. Defaults to the locale's." }, locale: { type: "select", options: LOCALES, default: "", tsType: "string", doc: "Defaults to the browser's." }, rtl: { type: "boolean", doc: "Docs only: render in a dir=\"rtl\" container." } },
    states: [{ name: "Roadmap", props: {}, description: "Drag Onboarding flows later: the pricing table, the beta and the launch follow." }, { name: "Read-only", props: { readOnly: true }, description: "Without onChange, items can still be opened but not moved." }, { name: "Without groups", props: { groups: false, title: "" } }],
    extraProps: [{ name: "items", type: "TimelineItem[]", description: "{ id, label, start: Date, end?: Date, group?, color?, progress?, done?, overdue?, due?, dependsOn?: string[], trailing?, data? }. color: default, primary, success, warning, danger or any CSS color." }, { name: "onChange", type: "(items: TimelineItem[], changed: TimelineItem[]) => void", description: "Without it, items can't be moved." }, { name: "onItemClick", type: "(item: TimelineItem) => void" }, { name: "defaultView / onViewChange", type: "TimelineView / (view) => void" }, { name: "date / defaultDate / onDateChange", type: "Date / (date) => void", default: "today", description: "The day to scroll to. onDateChange is called by the header's controls, not while scrolling." }, { name: "description", type: "ReactNode" }, { name: "actions", type: "ReactNode", description: "Buttons after the date controls." }, { name: "rowHeader", type: "string", default: "\"Item\"" }, { name: "label", type: "string", default: "\"Timeline\"", description: "Accessible name when there's no title." }],
    render: (p) => <div dir={bool(p.rtl) ? "rtl" : undefined} style={{ width: "100%" }}><TimelineDemo key={JSON.stringify(p)} p={p} /></div>,
    code: (p) => jsx("Timeline", { title: p.title ? q(str(p.title)) : undefined, rowHeader: q("Task"), items: "{items}", groups: p.groups !== false ? '{[{ id: "design", label: "Design" }, { id: "backend", label: "Backend", color: "success" }]}' : undefined, view: "{view}", onViewChange: "{setView}", onChange: p.readOnly ? undefined : "{setItems}", onItemClick: "{(item) => open(item.id)}", weekStartsOn: p.weekStartsOn ? `{${str(p.weekStartsOn)}}` : undefined, locale: p.locale ? q(str(p.locale)) : undefined }),
    cssBlocks: ["Timeline"], related: ["event-calendar", "board", "task-list", "segmented"],
  },
  {
    slug: "date-picker", name: "DatePicker", group: "Inputs", description: "A field that opens a Calendar in a Popover. Picking a day closes it and returns focus. With editable the date can be typed too.",
    usage: ["Wrap in Field for a label; the trigger is named by the label and the current value.", "format takes Intl.DateTimeFormat options; the default is the locale's medium date. Not with editable, where the text must also be readable back.", "editable takes typing in the locale's order with any separator or none (31/12/2027, 31-12-27, 311227), without a year (31/12) or year first (2027-12-31). It is read on blur or Enter; Escape restores the last date, ArrowDown opens the calendar, and emptying the field gives null.", "With time, a time follows the date as in TimePicker: 31/12 14:30, 31/12 9pm. A date typed alone keeps the time already there; without one it is rejected rather than taken as midnight.", "A rejected entry gives null and the reason: onChange(null, { validity, message }). validity is \"unreadable\", \"too-early\", \"too-late\" or \"unavailable\"; message is a sentence in the provider's language, for Field's hint. The text stays, and a native form won't submit it.", "min and max compare whole days, also with time: with min={new Date()} an earlier time today is accepted.", "name submits 2027-12-31, or 2027-12-31T14:30 with time, in local time. It works without editable too."],
    controls: { placeholder: { type: "text", default: "Pick a date", doc: "With editable, defaults to the locale's order: dd/mm/yyyy." }, value: { type: "boolean", default: true, doc: "Docs only: start with today picked." }, editable: { type: "boolean", doc: "Type the date as well: a text input with a calendar button." }, required: { type: "boolean", doc: "With editable: a native form doesn't submit while it is empty." }, time: { type: "boolean", doc: "Also pick a time: a list every 15 minutes beside the calendar. Picking a time closes it." }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, locale: { type: "select", options: LOCALES, default: "" }, disableWeekends: { type: "boolean" }, block: { type: "boolean" }, disabled: { type: "boolean" } },
    states: [{ name: "Filled", props: {} }, { name: "Empty", props: { value: false } }, { name: "Weekdays only", props: { value: false, disableWeekends: true, placeholder: "Pick a weekday" } }, { name: "With time", props: { time: true, placeholder: "Pick a date and time" } }, { name: "Typed", props: { editable: true } }, { name: "Typed, with time", props: { editable: true, time: true, value: false } }],
    extraProps: [{ name: "value / defaultValue / onChange", type: "Date | null / (date) => void", description: "With editable, onChange is (date: Date | null, { validity, message }) => void." }, { name: "name", type: "string", description: "Adds a hidden input with the date for forms." }, { name: "min / max / isDateDisabled / today / weekStartsOn", type: "As on Calendar" }, { name: "format", type: "Intl.DateTimeFormatOptions", default: "{ dateStyle: \"medium\" }" }, { name: "icon", type: "IconType", default: "\"calendar\"" }],
    render: (p) => bool(p.editable) ? <div style={{ width: bool(p.block) ? "100%" : undefined, maxWidth: 320 }}><DateFieldDemo key={JSON.stringify(p)} p={p} /></div> : <div style={{ width: bool(p.block) ? "100%" : undefined, maxWidth: 320 }}><Field label="Due date"><DatePicker key={JSON.stringify(p)} defaultValue={bool(p.value) ? (bool(p.time) ? new Date(today().setHours(14, 30)) : today()) : null} time={bool(p.time)} placeholder={str(p.placeholder)} size={opt(p.size, "md")} locale={str(p.locale) || undefined} isDateDisabled={bool(p.disableWeekends) ? weekend : undefined} block={bool(p.block)} disabled={bool(p.disabled)} /></Field></div>,
    code: (p) => `${p.editable ? "const [error, setError] = useState<string>();\n\n" : ""}<Field label="Due date"${p.editable ? " error={!!error} hint={error}" : ""}>\n${jsx("DatePicker", { editable: bool(p.editable), required: bool(p.editable) && bool(p.required), value: "{date}", onChange: p.editable ? "{(date, { message }) => { setDate(date); setError(message); }}" : "{setDate}", time: bool(p.time), placeholder: p.placeholder !== "Pick a date" ? q(str(p.placeholder)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, locale: p.locale ? q(str(p.locale)) : undefined, isDateDisabled: p.disableWeekends ? "{(d) => d.getDay() % 6 === 0}" : undefined, block: bool(p.block), disabled: bool(p.disabled) }, undefined, 1)}\n</Field>`,
    cssBlocks: ["Date picker", "Calendar", "Popover", "Input"], related: ["calendar", "date-range-picker", "popover"],
  },
  {
    slug: "date-range-picker", name: "DateRangePicker", group: "Inputs", description: "Pick a start and end date across two months, or a preset like Last 7 days. Closes once the range is complete. With editable both ends can be typed too.",
    usage: ["Pass presets={dateRangePresets} for Today, Last 7 and 30 days, This and Last month and This year, or your own { label, range } list.", "The value is written with Intl's formatRange, so shared parts (month, year) are not repeated.", "editable shows two inputs, each read and checked as in DatePicker with editable. Either end can be empty, so the value is { start: Date | null, end: Date | null }.", "onChange also gets { start, end }, each with { validity, message }. If the start is after the end, the end edited last is rejected with \"out-of-order\"; fixing either one checks both again. The same day for both is fine.", "errors shows a message under one end only and marks it invalid. Pass the messages from onChange, or your own, such as a missing end.", "startName and endName submit each end as 2027-12-31. Only the two ends are checked: a range may span unavailable days."],
    controls: { presets: { type: "boolean", default: true, doc: "DateRangePreset[]: { label, range: (today?: Date) => DateRange }. range gets the picker's today. Here: dateRangePresets." }, months: { type: "number", default: 2, min: 1, max: 3 }, value: { type: "boolean", default: true, doc: "Docs only: start with the last 7 days picked." }, editable: { type: "boolean", doc: "Type both ends as well: two text inputs and a calendar button." }, required: { type: "boolean", doc: "With editable: a native form doesn't submit while either end is empty." }, size: { type: "select", options: SIZES, default: "md" }, locale: { type: "select", options: LOCALES, default: "" }, block: { type: "boolean" }, disabled: { type: "boolean" } },
    states: [{ name: "With presets", props: {} }, { name: "Plain", props: { presets: false, value: false } }, { name: "Typed", props: { editable: true } }],
    extraProps: [{ name: "value / defaultValue / onChange", type: "DateRange | null / (range) => void", description: "{ start: Date, end: Date }. With editable either end can be null, and onChange is (range, { start: { validity, message }, end: { validity, message } }) => void." }, { name: "startName / endName", type: "string", description: "Add hidden inputs with each end for forms." }, { name: "errors", type: "{ start?: string, end?: string }", description: "With editable: a message under one end." }, { name: "min / max / isDateDisabled / today / weekStartsOn / format", type: "As on DatePicker", description: "Presets count from today too." }],
    render: (p) => bool(p.editable) ? <DateRangeFieldDemo key={JSON.stringify(p)} p={p} /> : <Field label="Period"><DateRangePicker key={JSON.stringify(p)} defaultValue={bool(p.value) ? dateRangePresets[1].range() : null} presets={bool(p.presets) ? dateRangePresets : undefined} months={num(p.months, 2)} size={opt(p.size, "md")} locale={str(p.locale) || undefined} block={bool(p.block)} disabled={bool(p.disabled)} /></Field>,
    code: (p) => `${p.editable ? "const [errors, setErrors] = useState<{ start?: string; end?: string }>({});\n\n" : ""}<Field label="Period">\n${jsx("DateRangePicker", { editable: bool(p.editable), required: bool(p.editable) && bool(p.required), value: "{range}", onChange: p.editable ? "{(range, { start, end }) => { setRange(range); setErrors({ start: start.message, end: end.message }); }}" : "{setRange}", errors: p.editable ? "{errors}" : undefined, block: bool(p.block), disabled: bool(p.disabled), presets: p.presets ? "{dateRangePresets}" : undefined, months: num(p.months, 2) !== 2 ? `{${num(p.months, 2)}}` : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, locale: p.locale ? q(str(p.locale)) : undefined }, undefined, 1)}\n</Field>`,
    cssBlocks: ["Date picker", "Calendar", "Popover", "Input"], related: ["date-picker", "calendar"],
  },
  {
    slug: "time-picker", name: "TimePicker", group: "Inputs", description: "A time-of-day field: type a time or pick one from a list of times every step minutes. 12- or 24-hour.",
    usage: ["Typing is free and read on blur or Enter: \"930\", \"9:30pm\", \"21:30\" and \"9 a.m.\" all work. Escape reverts; unreadable text goes back to the last value.", "ArrowDown or the clock button opens the list, which opens on the picked time. Arrows and typeahead move, Enter picks.", "The value is \"HH:mm\" in 24-hour time, as <input type=\"time\">, whatever hour12 shows.", "For a date and a time together, use DatePicker with time."],
    controls: { value: { type: "boolean", default: true, doc: "Docs only: start with 9:30 picked." }, step: { type: "select", options: ["5", "10", "15", "30", "60"], default: "15", doc: "number: minutes between listed times." }, hour12: { type: "select", options: ["", "true", "false"], default: "", doc: "boolean: AM/PM or 24-hour. Defaults to the locale's." }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, block: { type: "boolean" }, disabled: { type: "boolean" } },
    states: [{ name: "Filled", props: {} }, { name: "Empty", props: { value: false } }, { name: "24-hour, 30 min", props: { hour12: "false", step: "30" } }],
    extraProps: [{ name: "value / defaultValue / onChange", type: "string | null / (time) => void", description: "\"HH:mm\", 24-hour." }, { name: "placeholder", type: "string", default: "\"9:00 AM\" or \"09:00\"" }, { name: "locale", type: "string", description: "Picks the default hour12." }, { name: "aria-label", type: "string" }],
    render: (p) => <div style={{ width: bool(p.block) ? "100%" : undefined, maxWidth: 320 }}><Field label="Start time"><TimePicker key={JSON.stringify(p)} defaultValue={bool(p.value) ? "09:30" : null} step={Number(opt(p.step, "15"))} hour12={p.hour12 ? p.hour12 === "true" : undefined} size={opt(p.size, "md")} block={bool(p.block)} disabled={bool(p.disabled)} /></Field></div>,
    code: (p) => `<Field label="Start time">\n${jsx("TimePicker", { value: "{time}", onChange: "{setTime}", step: p.step && p.step !== "15" ? `{${str(p.step)}}` : undefined, hour12: p.hour12 ? `{${str(p.hour12)}}` : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, block: bool(p.block), disabled: bool(p.disabled) }, undefined, 1)}\n</Field>`,
    cssBlocks: ["Time picker", "Popover", "Input"], related: ["date-picker", "input", "popover"],
  },
  {
    slug: "password-input", name: "PasswordInput", group: "Inputs", description: "An Input with a show/hide button, an optional weak / fair / strong meter and a Caps Lock hint.",
    usage: ["Turn strength on for sign-up and new-password forms; it also sets autocomplete=\"new-password\" (otherwise current-password).", "The built-in score is rough (length and character kinds). Pass a function returning 0–3 to use your own, e.g. zxcvbn. passwordStrength is exported.", "The Caps Lock hint shows while typing with Caps Lock on. Strength and the hint are announced politely.", "Takes every Input prop except type, trailing and append."],
    controls: { label: { type: "text", default: "Password" }, placeholder: { type: "text", default: "" }, strength: { type: "boolean", default: true, doc: "boolean | (password) => 0 | 1 | 2 | 3" }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, disabled: { type: "boolean" } },
    states: [{ name: "New password", props: {} }, { name: "Sign in", props: { strength: false } }],
    extraProps: [{ name: "value / defaultValue / onChange", type: "As on Input" }],
    render: (p) => <div style={{ width: "100%", maxWidth: 320 }}><Field label={str(p.label) || undefined} hint={bool(p.strength) ? "At least 12 characters, with numbers and symbols." : undefined}><PasswordInput key={String(p.strength)} defaultValue={bool(p.strength) ? "correct-horse" : undefined} placeholder={str(p.placeholder) || undefined} strength={bool(p.strength)} size={opt(p.size, "md")} disabled={bool(p.disabled)} aria-label={str(p.label) ? undefined : "Password"} /></Field></div>,
    code: (p) => `<Field label="${str(p.label)}">\n${jsx("PasswordInput", { placeholder: p.placeholder ? q(str(p.placeholder)) : undefined, strength: bool(p.strength), size: p.size !== "md" ? q(str(p.size)) : undefined, disabled: bool(p.disabled) }, undefined, 1)}\n</Field>`,
    cssBlocks: ["Password input", "Input"], related: ["input", "one-time-code-input"],
  },
  {
    slug: "phone-input", name: "PhoneInput", group: "Inputs", description: "A country picker and a number field in one control. Formats as you type and gives the number in E.164.",
    usage: ["The value is E.164 (\"+14155550123\"), ready to store or dial; an empty field is \"\". With name, a form submits the same.", "Typing or pasting a number that starts with + picks its country. A leading 0 that is only dialed inside the country is dropped.", "onChange also gets { country, validity }; validity is \"too-short\", \"too-long\" or null. phoneValidity(value) gives the same anywhere, including on the server. It checks length, not whether the number exists.", "Show the error once the field is left, not while the number is still being typed.", "Countries that share a dial code (US and Canada) can't be told apart from the number; defaultCountry settles it.", "Takes every Input prop except type, leading, prepend and icon."],
    controls: { value: { type: "text", default: "", doc: "E.164. Controlled with onChange, or defaultValue for uncontrolled." }, defaultCountry: { type: "select", options: ["US", "GB", "DE", "BR", "IN", "JP", "KE"], default: "US", tsType: "string", doc: "Two-letter country code to start with." }, size: { type: "select", options: CONTROL_SIZES, default: "md" }, disabled: { type: "boolean" } },
    states: [{ name: "Default", props: {} }, { name: "With error", props: { value: "+1415555" } }, { name: "Pre-filled", props: { value: "+447911123456" } }],
    extraProps: [{ name: "onChange", type: "(value: string, { country, validity }) => void" }, { name: "defaultValue", type: "string" }, { name: "placeholder", type: "string", description: "Defaults to the country's format in zeros." }],
    render: (p) => <div style={{ width: "100%", maxWidth: 320 }}><PhoneInputDemo key={JSON.stringify(p)} p={p} /></div>,
    code: (p) => `const [phone, setPhone] = useState(${q(str(p.value))});\nconst [checked, setChecked] = useState(false);\nconst problem = checked ? phoneValidity(phone) : null; // "too-short" | "too-long" | "invalid" | null\n\n<Field label="Phone number" error={!!problem} hint={problem ? "Check the number." : undefined}>\n${jsx("PhoneInput", { value: "{phone}", onChange: "{setPhone}", onBlur: "{() => setChecked(true)}", defaultCountry: p.defaultCountry !== "US" ? q(str(p.defaultCountry)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, disabled: bool(p.disabled) }, undefined, 1)}\n</Field>`,
    cssBlocks: ["Phone input", "Input", "Popover"], related: ["input", "autocomplete", "one-time-code-input"],
  },
  {
    slug: "one-time-code-input", name: "OneTimeCodeInput", group: "Inputs", description: "Boxes for a verification code: auto-advance, Backspace goes back, paste and SMS autofill fill every box.",
    usage: ["One real input sits under the boxes with autocomplete=\"one-time-code\", so browsers and phones offer the code from a message.", "onComplete fires once every box is filled; verify there and set error when the code is wrong.", "Digits only by default; alphanumeric allows letters and uppercases them. Pasted spaces and dashes are dropped.", "Wrap in Field for a label; the Field's error marks it too."],
    controls: { length: { type: "number", default: 6, min: 4, max: 8 }, separator: { type: "boolean", default: true }, alphanumeric: { type: "boolean" }, error: { type: "boolean" }, size: { type: "select", options: SIZES, default: "md" }, disabled: { type: "boolean" } },
    states: [{ name: "Digits", props: {} }, { name: "Wrong code", props: { error: true } }, { name: "Letters, no separator", props: { alphanumeric: true, separator: false, length: 5 } }],
    extraProps: [{ name: "value / defaultValue / onChange", type: "string / (code) => void" }, { name: "onComplete", type: "(code) => void" }, { name: "name / autoFocus", type: "As on input" }, { name: "aria-label", type: "string", default: "\"Verification code\"" }],
    render: (p) => <Field label="Verification code" error={bool(p.error)} hint={bool(p.error) ? "That code is not right. Try again." : undefined}><OneTimeCodeInput key={`${p.length}-${p.alphanumeric}`} defaultValue={bool(p.error) ? "123456".slice(0, num(p.length, 6)) : ""} length={num(p.length, 6)} separator={bool(p.separator)} alphanumeric={bool(p.alphanumeric)} size={opt(p.size, "md")} disabled={bool(p.disabled)} /></Field>,
    code: (p) => `<Field label="Verification code">\n${jsx("OneTimeCodeInput", { length: num(p.length, 6) !== 6 ? `{${num(p.length, 6)}}` : undefined, separator: bool(p.separator), alphanumeric: bool(p.alphanumeric), error: bool(p.error), size: p.size !== "md" ? q(str(p.size)) : undefined, disabled: bool(p.disabled), onComplete: "{verify}" }, undefined, 1)}\n</Field>`,
    cssBlocks: ["One-time code input"], related: ["password-input", "input"],
  },
  {
    slug: "rating", name: "Rating", group: "Inputs", description: "Stars, or any icon, from 0 to max. Half steps, a read-only display mode, hover preview and arrow keys.",
    usage: ["It is a slider: arrows change it by one (or a half with half), Home and End go to 0 and max. Clicking the current value clears it.", "Hovering previews the value under the pointer; the left half of an icon is a half with half.", "readOnly shows any value, partial ones included (4.3), and reads as \"4.3 out of 5\".", "icon takes any Lucide name or icon element, e.g. \"heart\". The color is --rating-color."],
    controls: { value: { type: "number", default: 3.5, min: 0, max: 10, step: 0.5, doc: "Docs only: the starting value (defaultValue)." }, max: { type: "number", default: 5, min: 1, max: 10 }, half: { type: "boolean", default: true }, readOnly: { type: "boolean" }, icon: { type: "select", options: ["star", "heart", "thumbsUp", "flame"], default: "star" }, label: { type: "text", default: "", tsType: "ReactNode" }, size: { type: "select", options: SIZES, default: "md" }, disabled: { type: "boolean" } },
    states: [{ name: "Pick", props: {} }, { name: "Review summary", props: { readOnly: true, value: 4.3, label: "4.3 (128 reviews)", half: false } }, { name: "Hearts", props: { icon: "heart", value: 3, half: false, size: "lg" } }],
    extraProps: [{ name: "value / defaultValue / onChange", type: "number / (value) => void" }, { name: "aria-label", type: "string", default: "\"Rating\"" }],
    render: (p) => <Rating key={`${p.value}-${p.half}`} defaultValue={num(p.value, 3.5)} max={num(p.max, 5)} half={bool(p.half)} readOnly={bool(p.readOnly)} icon={opt(p.icon, "star")} label={str(p.label) || undefined} size={opt(p.size, "md")} disabled={bool(p.disabled)} />,
    code: (p) => jsx("Rating", { [p.readOnly ? "value" : "defaultValue"]: `{${num(p.value, 3.5)}}`, max: num(p.max, 5) !== 5 ? `{${num(p.max, 5)}}` : undefined, half: bool(p.half), readOnly: bool(p.readOnly), icon: p.icon && p.icon !== "star" ? q(str(p.icon)) : undefined, label: p.label ? q(str(p.label)) : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, disabled: bool(p.disabled) }),
    cssBlocks: ["Rating"], related: ["slider", "radio"],
  },
  /* ---------------- People and activity ---------------- */
  {
    slug: "relative-time", name: "RelativeTime", group: "Data", description: "A time as people say it: just now, 3 min ago, yesterday, in 2 hours, then a short date. Keeps itself up to date.",
    usage: ["Reads as a relative time for a week either way, then as a short date, with the year when it isn't this one.", "Updates every 30 seconds within an hour of now and hourly after that. All of them share one timer, which stops while the page is hidden.", "The full date and time shows in a tooltip on hover and focus. Inside a button or link, set hideTooltip: there it can't be a Tab stop of its own.", "The server renders the plain date in UTC and the browser swaps in the relative text, so hydration always matches."],
    controls: { date: { type: "select", options: Object.keys(relativeTimes), default: "Now", tsType: "Date | string | number", doc: "Anything new Date() takes. The demo picks from a few moments." }, numeric: { type: "select", options: ["auto", "always"], default: "auto", doc: "\"yesterday\" or \"1 day ago\"." }, compact: { type: "boolean", doc: "The shortest form: now, 5m, 3h, 1d, 2w, 2mo, 1y." }, locale: { type: "select", options: ["", "en-US", "fr", "de", "ja", "ar"], default: "", tsType: "string", doc: "Defaults to the browser's." }, hideTooltip: { type: "boolean" } },
    states: [...Object.keys(relativeTimes).map((name) => ({ name, props: { date: name } as Record<string, unknown> })), { name: "Compact", props: { date: "Months ago", compact: true }, description: "For dense lists: now, 5m, 3h, 1d, 2w, 2mo, 1y." }],
    extraProps: [{ name: "now", type: "Date", description: "Fixed reference time instead of the clock; the text then never updates." }, { name: "…", type: "Plus every native attribute of <time>." }],
    render: (p) => <RelativeTime key={str(p.date)} date={relativeTimes[str(p.date, "Now")]} numeric={opt(p.numeric, "auto")} compact={bool(p.compact)} locale={str(p.locale) || undefined} hideTooltip={bool(p.hideTooltip)} />,
    code: (p) => jsx("RelativeTime", { date: "{comment.createdAt}", numeric: p.numeric === "always" ? q("always") : undefined, compact: bool(p.compact), locale: p.locale ? q(str(p.locale)) : undefined, hideTooltip: bool(p.hideTooltip) }),
    cssBlocks: ["Relative time", "Tooltip"], related: ["activity-feed", "notification-center", "tooltip"],
  },
  {
    slug: "activity-feed", name: "ActivityFeed", group: "Data", description: "A timeline of events: avatar or icon markers on a connecting line, actor and action, relative times and attached content, grouped by day.",
    usage: ["Events are data; verb and target are ReactNodes, so links and badges go right in.", "content holds what came with the event: a comment, a diff, attachments.", "Times render as <time> with the full date in a tooltip, via Intl.RelativeTimeFormat. They update themselves; RelativeTime does the same anywhere else."],
    controls: { groupByDay: { type: "boolean", default: true } },
    extraProps: [{ name: "events", type: "ActivityEvent[]", description: "{ id, actor?: { name, avatar? }, icon?, color?, verb, target?, time, content? }" }, { name: "now", type: "Date", description: "Reference time for relative timestamps." }, { name: "locale", type: "string", description: "Locale for times and day headings; the browser's by default." }, { name: "aria-label", type: "string", default: '"Activity"' }],
    render: (p) => <div style={{ width: "100%", maxWidth: 520 }}><ActivityFeed events={demoActivity} groupByDay={bool(p.groupByDay)} /></div>,
    code: (p) => `<ActivityFeed${p.groupByDay ? "" : " groupByDay={false}"}\n  events={[\n    { id: "1", actor: { name: "Ada Lovelace" }, verb: "commented on", target: <a href="/issues/12">Onboarding redesign</a>, time: comment.createdAt,\n      content: <Card size="sm"><Text size="sm">{comment.body}</Text></Card> },\n    { id: "2", icon: "checkCircle", color: "success", verb: "Deploy to production succeeded", time: deploy.finishedAt },\n  ]}\n/>`,
    cssBlocks: ["Activity feed"], related: ["notification-center", "avatar", "attachment"],
  },
  {
    slug: "notification-center", name: "NotificationCenter", group: "Overlays", description: "A bell with an unread count that opens a panel of notifications: All and Unread tabs, mark all as read, per-item actions and an empty state.",
    usage: ["Notifications are data you own; the callbacks tell you what to change.", "The list is one Tab stop: arrows, Home and End move between notifications, Tab reaches the focused one's actions.", "Opening a notification marks it read and calls onSelect."],
    controls: { defaultFilter: { type: "select", options: ["all", "unread"], default: "all" }, align: { type: "select", options: ["start", "center", "end"], default: "end" }, dismissible: { type: "boolean", default: true, doc: "Pass onDismiss for a remove button per item." }, empty: { type: "boolean", doc: "No notifications: shows the EmptyState." } },
    states: [{ name: "Unread", props: {} }, { name: "Unread filter", props: { defaultFilter: "unread" } }, { name: "Empty", props: { empty: true } }],
    extraProps: [{ name: "notifications", type: "NotificationItem[]", description: "{ id, actor?: { name, avatar? }, icon?, title, description?, time, read? }" }, { name: "onSelect", type: "(notification) => void" }, { name: "onReadChange", type: "(id, read) => void", description: "Adds the per-item read toggle." }, { name: "onReadAll", type: "() => void", description: "Adds Mark all as read." }, { name: "onDismiss", type: "(id) => void" }, { name: "title", type: "string", default: '"Notifications"' }, { name: "size", type: '"sm" | "md" | "lg"', description: "Bell button size." }],
    render: (p) => <NotificationCenterDemo key={String(bool(p.empty))} p={p} />,
    code: (p) => `<NotificationCenter\n  notifications={notifications}${p.defaultFilter === "unread" ? '\n  defaultFilter="unread"' : ""}${p.align !== "end" ? `\n  align="${str(p.align)}"` : ""}\n  onSelect={(n) => router.push(n.url)}\n  onReadChange={(id, read) => markRead(id, read)}\n  onReadAll={markAllRead}${p.dismissible ? "\n  onDismiss={remove}" : ""}\n/>`,
    cssBlocks: ["Notification center"], related: ["popover", "badge", "empty-state", "activity-feed"],
  },
  {
    slug: "member-list", name: "MemberList", group: "Data", description: "Team members with a role per person, pending invites with resend and revoke, and an invite form for several emails at once.",
    usage: ["Each handler turns on its part: onInvite the form, onRoleChange the role selects, onRemove the remove action (always confirmed first), onResend and onRevoke the invite buttons.", "Pass currentUserId so the signed-in person is marked You and cannot remove themselves.", "Emails are collected as tokens; invalid ones and people already on the list are flagged and block sending."],
    controls: { invite: { type: "boolean", default: true, doc: "Pass onInvite for the invite form." }, editable: { type: "boolean", default: true, doc: "Pass onRoleChange and onRemove." }, pending: { type: "boolean", default: true, doc: "Members with pending: true are listed as invites." } },
    states: [{ name: "Admin", props: {} }, { name: "Read only", props: { invite: false, editable: false } }],
    extraProps: [{ name: "members", type: "Member[]", description: "{ id, name?, email, avatar?, role, pending? }" }, { name: "roles", type: "SelectOption[]", description: "{ value, label } for the selects." }, { name: "currentUserId", type: "string" }, { name: "onInvite", type: "(emails: string[], role: string) => void" }, { name: "onRoleChange / onRemove / onResend / onRevoke", type: "(id, role?) => void" }, { name: "defaultInviteRole", type: "string", description: "Defaults to the last role." }, { name: "teamName", type: "string", description: "Used in the remove confirmation." }],
    render: (p) => <Card><MemberListDemo p={p} /></Card>,
    previewOn: "surface",
    code: (p) => `<MemberList\n  members={members}\n  roles={[{ value: "owner", label: "Owner" }, { value: "admin", label: "Admin" }, { value: "member", label: "Member" }]}\n  currentUserId={me.id}\n  teamName="Acme Inc."${p.invite ? "\n  onInvite={(emails, role) => sendInvites(emails, role)}" : ""}${p.editable ? "\n  onRoleChange={(id, role) => updateRole(id, role)}\n  onRemove={(id) => removeMember(id)}" : ""}\n  onResend={resendInvite}\n  onRevoke={revokeInvite}\n/>`,
    cssBlocks: ["Member list"], related: ["token-input", "select", "avatar", "modal"],
  },
  /* ---------------- SaaS pages ---------------- */
  {
    slug: "app-shell", name: "AppShell", group: "Layout", description: "The page frame: a nav column, a header across the top and a scrolling main region. The nav turns into a drawer on narrow widths.",
    usage: ["Give it a container with a height (often 100dvh); nav and header stay put while main scrolls.", "Pass a SideNav as nav: on wide layouts its own collapse to a rail applies.", "Below 640px of the shell's width, a menu button at the start of the header opens the nav as a drawer; Escape, the backdrop, tabbing out or following a link closes it.", "Renders header and main landmarks, plus the nav landmark from SideNav. Set landmarks={false} when embedding it inside a page that already has them.", "inset puts nav and header on the surface and lifts main into a raised, rounded panel. The header stays outside the panel: it is shell chrome like the nav, so the panel holds only page content and Panes inside it fill it edge to edge."],
    controls: { width: { type: "number", default: 900, min: 320, max: 1200, step: 10, doc: "Container width in px, to try the narrow layout. Or drag the corner." }, nav: { type: "boolean", default: true }, collapsible: { type: "boolean", default: true, doc: "SideNav's collapse-to-rail toggle." }, inset: { type: "boolean", doc: "Nav and header on the surface, main as a raised rounded panel." }, content: { type: "select", options: ["overview", "contacts"], default: "overview", doc: "Demo content. Contacts: a rail, Panes with a List and a detail pane." } },
    states: [{ name: "Wide", props: {} }, { name: "Narrow", props: { width: 420 }, description: "The nav becomes a drawer behind the menu button." }, { name: "Inset contacts", props: { inset: true, content: "contacts" }, description: "A collapsed rail, then Panes in the raised panel: hairlines run flush to its edges. Rows show a 3-segment Progress meter." }],
    extraProps: [{ name: "nav / header / children", type: "ReactNode", description: "Nav column, top area, main content." }, { name: "navOpen / onNavOpenChange", type: "boolean / (open) => void", description: "Controlled drawer state on narrow widths." }, { name: "menuLabel", type: "string", default: "\"Open navigation\"" }, { name: "landmarks", type: "boolean", default: "true", description: "false renders header and main as divs." }],
    render: (p) => <AppShellDemo p={p} />,
    code: (p) => p.content === "contacts" ? `<AppShell${p.inset ? " inset" : ""} nav={<SideNav defaultCollapsed${p.collapsible ? " collapsible" : ""}>…</SideNav>} header={…}>\n  <Panes>\n    <Pane id="contacts" label="Contacts" defaultSize={42}>\n      <List>\n        <ListSection title="Customers">\n          <ListItem\n            leading={<Avatar name="Ada Lovelace" size="sm" />}\n            label="Ada Lovelace"\n            description="Analytical Engines"\n            trailing={<Progress segments={3} size="sm" value={3} max={3} color="success" label="Relationship: Strong" />}\n          />\n        </ListSection>\n      </List>\n    </Pane>\n    <Pane id="detail" label="Contact">…</Pane>\n  </Panes>\n</AppShell>` : `<div style={{ height: "100dvh" }}>\n  <AppShell${p.inset ? " inset" : ""}\n    nav={<SideNav${p.collapsible ? " collapsible" : ""} header={<Text size="title">Acme</Text>}><List>…</List></SideNav>}\n    header={<><Input size="sm" icon="search" placeholder="Search" aria-label="Search" /><span className="grow" /><Button size="sm" variant="fill" color="primary" icon="plus">New</Button></>}\n  >\n    <TextPair size="title" titleAs="h1" title="Overview" />\n    …\n  </AppShell>\n</div>`,
    cssBlocks: ["App shell", "Side nav"], related: ["side-nav"], previewOn: "surface",
  },

  {
    slug: "stat-tile", name: "StatTile", group: "Data", description: "A KPI: label, big value, change against the last period colored by whether it is good, and an optional sparkline.",
    usage: ["Format the value yourself; delta is a number whose sign sets the arrow.", "Set invert for metrics where lower is better (churn, latency, errors): a drop then shows green.", "Lay several out in a grid; they stretch to the column."],
    controls: { label: { type: "text", default: "Monthly revenue" }, value: { type: "text", default: "$48,200" }, delta: { type: "number", default: 12.4, min: -100, max: 100, step: 0.1 }, invert: { type: "boolean", doc: "Lower is better." }, caption: { type: "text", default: "vs. last month" }, trend: { type: "boolean", default: true, doc: "number[] for the sparkline." }, trendVariant: { type: "select", options: ["line", "area", "bars"], default: "area" }, trendPosition: { type: "select", options: ["bottom", "end"], default: "bottom", doc: "end: beside the value, sitting on its baseline." }, trendColor: { type: "select", options: ["auto", ...COLORS], default: "auto", doc: "auto follows the delta: green when good, red when bad." } },
    states: [{ name: "Growth", props: {} }, { name: "Lower is better", props: { label: "Churn", value: "3.2%", delta: -0.4, invert: true } }, { name: "Bad news", props: { label: "Active users", value: "1,284", delta: -8 } }, { name: "Compact", props: { label: "Pro sales", value: "61", delta: 47, caption: "", trendVariant: "bars", trendPosition: "end", trendColor: "default" }, description: "Bars beside the value, in the muted color, while the delta keeps its own." }],
    extraProps: [{ name: "deltaSuffix", type: "string", default: "\"%\"" }],
    render: (p) => <div style={{ width: "100%", maxWidth: 280 }}><StatTile label={str(p.label)} value={str(p.value)} delta={num(p.delta, 0)} invert={bool(p.invert)} caption={str(p.caption) || undefined} trend={bool(p.trend) ? (num(p.delta, 0) * (p.invert ? -1 : 1) >= 0 ? saasStats.revenue : [...saasStats.revenue].reverse()) : undefined} trendVariant={opt(p.trendVariant, "area")} trendPosition={opt(p.trendPosition, "bottom")} trendColor={opt(p.trendColor, "auto")} /></div>,
    code: (p) => jsx("StatTile", { label: q(str(p.label)), value: q(str(p.value)), delta: `{${num(p.delta, 0)}}`, invert: bool(p.invert), caption: p.caption ? q(str(p.caption)) : undefined, trend: p.trend ? "{[32, 34, 31, 38, 41, 40, 46, 48]}" : undefined, trendVariant: p.trend && p.trendVariant !== "area" ? q(str(p.trendVariant)) : undefined, trendPosition: p.trend && p.trendPosition === "end" ? q("end") : undefined, trendColor: p.trend && p.trendColor && p.trendColor !== "auto" ? q(str(p.trendColor)) : undefined }),
    cssBlocks: ["Stat tile", "Sparkline"], related: ["sparkline", "card"],
  },
  {
    slug: "sparkline", name: "Sparkline", group: "Data", description: "A tiny inline line, area or bar chart from an array of numbers, for a trend next to a figure.",
    usage: ["It stretches to its box; set the height with --sparkline-height or a class.", "Without color it uses the surrounding text color.", "Screen readers get one image labelled with the trend, e.g. \"Up from 32 to 48, low 31, high 48\"; pass label to say it your way."],
    controls: { variant: { type: "select", options: ["line", "area", "bars"], default: "area" }, color: { type: "select", options: COLORS, default: "primary" }, data: { type: "text", default: "32 34 31 38 41 40 46 48", doc: "number[]. Space-separated here." } },
    extraProps: [{ name: "label", type: "string", description: "Accessible name; defaults to a summary of the trend." }],
    render: (p) => <div style={{ width: "100%", maxWidth: 240 }}><Sparkline data={str(p.data).split(/\s+/).map(Number).filter((n) => !Number.isNaN(n))} variant={opt(p.variant, "area")} color={opt(p.color, "default")} /></div>,
    code: (p) => jsx("Sparkline", { data: `{[${str(p.data).split(/\s+/).filter(Boolean).join(", ")}]}`, variant: p.variant !== "line" ? q(str(p.variant)) : undefined, color: p.color !== "default" ? q(str(p.color)) : undefined }),
    cssBlocks: ["Sparkline"], related: ["stat-tile", "progress"],
  },
  {
    slug: "bar-chart", name: "BarChart", group: "Data", description: "Bars per category for one or more series, side by side or stacked, as columns or horizontal bars.",
    usage: [...chartUsage, "Use horizontal for long category names or rankings, sorted largest first. Names longer than a third of the width end in …, with the full name in the tooltip.", "Stack when the total matters as much as the parts.", annotationUsage, "highlight picks out one bar, by position or category, with a small pill above it."],
    controls: { ...chartHeaderControls("Revenue", "Monthly recurring, by plan"), ...axisControls, orientation: { type: "select", options: ["vertical", "horizontal"], default: "vertical" }, stacked: { type: "boolean", default: true }, fill: { type: "boolean", doc: "Widen the bars to fill each category's space." }, legend: { type: "boolean", default: true, doc: "Defaults to on for two or more series." }, annotations: { type: "select", options: ["none", "target", "event"], default: "none", tsType: annotationType, doc: annotationDoc }, highlight: { type: "boolean", tsType: "number | string | { at, label? }", doc: "One bar by position or category, with an optional pill above it. Demo: the tallest, labelled Best." }, data: { type: "select", options: ["revenue", "requests", "products"], default: "revenue", doc: "Demo: monthly revenue by plan, hourly requests for one day, or sales of products with long names." } },
    states: [{ name: "Stacked revenue", props: {} }, { name: "Grouped", props: { stacked: false } }, { name: "Horizontal", props: { orientation: "horizontal" } }, { name: "Long names", description: "Names get up to a third of the width, then end in …; the tooltip shows them in full.", props: { data: "products", orientation: "horizontal", title: "Sales by product", description: "This month" } }, { name: "Axis and tooltip formats", description: "Short amounts on the axis, cents in the tooltip.", props: { formats: true } }, { name: "No header", props: { title: "", description: "" } },
      { name: "Target line", description: "A dashed line at a fixed value, labelled at its end.", props: { annotations: "target" } }, { name: "Horizontal annotations", description: "The same annotations on horizontal bars: categories run down the side, so the event crosses sideways.", props: { orientation: "horizontal", annotations: "event" } },
      { name: "Requests today", description: "A dashed line at the average, the busiest hour highlighted and only the first and last hour on the axis.", props: { data: "requests", title: "Requests today", description: "requests", trailing: "caption", stacked: false, fill: true, xAxis: "ends", yAxis: false, grid: false, annotations: "target", highlight: true, height: 140 } }],
    extraProps: chartWithAxes,
    render: (p) => {
      const { requests, index, data, series, format, total, annotations, highlight } = barDemo(p);
      const header = chartHeader(p);
      return <BarChart data={data} index={index} series={series} stacked={bool(p.stacked)} fill={bool(p.fill)} orientation={opt(p.orientation, "vertical")} formatter={bool(p.formats) ? usdFull : format} axisFormatter={bool(p.formats) ? usdCompact : undefined} {...chartAxes(p)} {...header} {...chartNote(p)}
        description={requests && header.description ? <><Text as="span" size="title" numeric style={{ color: "var(--color-text)" }}>{total.toLocaleString("en-US")}</Text> {header.description}</> : header.description}
        annotations={annotations} highlight={bool(p.highlight) ? highlight : undefined} />;
    },
    code: (p) => {
      const { requests, products, index, total, annotationsCode, highlight } = barDemo(p);
      return jsx("BarChart", {
        data: requests ? "{requests}" : products ? "{products}" : "{revenue}", index: q(index),
        series: requests ? '{[{ key: "requests", label: "Requests" }]}' : products ? '{[{ key: "sales", label: "Sales" }]}' : '{[{ key: "starter", label: "Starter" }, { key: "pro", label: "Pro" }, { key: "enterprise", label: "Enterprise" }]}',
        stacked: bool(p.stacked), fill: bool(p.fill), orientation: p.orientation === "horizontal" ? q("horizontal") : undefined, formatter: requests ? undefined : bool(p.formats) ? "{(n) => usd.format(n)}" : "{usd}", axisFormatter: bool(p.formats) ? "{(n) => usdShort.format(n)}" : undefined, legend: p.legend === false ? "{false}" : undefined, ...chartAxesCode(p), ...chartHeaderCode(p),
        ...(requests && p.description ? { description: `{<><Text as="span" size="title" style={{ color: "var(--color-text)" }}>${total.toLocaleString("en-US")}</Text> ${str(p.description)}</>}` } : {}),
        annotations: annotationsCode,
        highlight: bool(p.highlight) ? `{{ at: "${highlight.at}", label: "Best" }}` : undefined,
        height: typeof p.height === "number" ? `{${p.height}}` : undefined,
      });
    },
    cssBlocks: ["Chart"], related: ["line-chart", "area-chart", "donut-chart", "funnel-chart"],
  },
  {
    slug: "line-chart", name: "LineChart", group: "Data", description: "One or more series as lines over shared categories, usually time, curved or straight.",
    usage: [...chartUsage, "Lines suit change over time; for parts of a total use a stacked AreaChart or BarChart.", annotationUsage],
    controls: { ...chartHeaderControls("Weekly active users", "By platform, last 8 weeks"), ...axisControls, curved: { type: "boolean", default: true }, points: { type: "boolean", doc: "A dot on every data point." }, annotations: { type: "boolean", tsType: annotationType, doc: annotationDoc }, legend: { type: "boolean", default: true } },
    states: [{ name: "Curved", props: {} }, { name: "Straight with points", props: { curved: false, points: true } }, { name: "Annotations", description: "A band across a range of values and a line at one week.", props: { annotations: true } }],
    extraProps: chartWithAxes,
    render: (p) => <LineChart data={chartUsers} index="week" series={chartPlatforms} curved={bool(p.curved)} points={bool(p.points)} annotations={bool(p.annotations) ? [{ y: 2000, y2: 3000, label: "Goal", color: "success" }, { x: "W4", label: "New onboarding" }] : undefined} formatter={compact} {...chartAxes(p)} {...chartHeader(p)} {...chartNote(p)} />,
    code: (p) => jsx("LineChart", { data: "{users}", index: q("week"), series: '{[{ key: "web", label: "Web" }, { key: "ios", label: "iOS" }, { key: "android", label: "Android" }]}', curved: p.curved ? undefined : "{false}", points: bool(p.points), annotations: bool(p.annotations) ? `{[\n    { y: 2000, y2: 3000, label: "Goal", color: "success" },\n    { x: "W4", label: "New onboarding" },\n  ]}` : undefined, legend: p.legend === false ? "{false}" : undefined, ...chartAxesCode(p), ...chartHeaderCode(p) }),
    cssBlocks: ["Chart"], related: ["area-chart", "bar-chart", "scatter-chart", "sparkline"],
  },
  {
    slug: "area-chart", name: "AreaChart", group: "Data", description: "Filled areas over shared categories, a single series or stacked into a total.",
    usage: [...chartUsage, "Stack when the series add up to a whole, like traffic by source; overlapping areas get hard to read past two.", annotationUsage],
    controls: { ...chartHeaderControls("Traffic", "Sessions by source this week"), ...axisControls, stacked: { type: "boolean", default: true }, curved: { type: "boolean", default: true }, single: { type: "boolean", doc: "Demo: one series." }, annotations: { type: "boolean", tsType: annotationType, doc: annotationDoc }, legend: { type: "boolean", default: true } },
    states: [{ name: "Stacked", props: {} }, { name: "Single", props: { single: true } }, { name: "Annotations", description: "An avatar where someone took over, a band for their time that fades out, and a flag. Hover a marker for its label.", props: { annotations: true, title: "Team size", description: "People, by month" } }],
    extraProps: chartWithAxes,
    render: (p) => bool(p.annotations) ? <AreaChart data={chartTeam} index="month" series={chartTeamSeries} curved={bool(p.curved)} {...chartAxes(p)} {...chartHeader(p)} {...chartNote(p)} annotations={[
      { x: "Nov '22", label: "Ada takes over", color: "success", marker: <Avatar name="Ada Lovelace" src="/images/pug.jpg" size="xs" /> },
      { x: "Nov '22", x2: "Jan '24", color: "success", fade: "end" },
      { x: "Feb '24", label: "Hiring freeze", color: "danger", marker: <span style={{ translate: "-25%" }}><Icon name="flagTriangleLeft" /></span> },
    ]} /> : <AreaChart data={chartTraffic} index="day" series={bool(p.single) ? chartSources.slice(0, 1) : chartSources} stacked={bool(p.stacked)} curved={bool(p.curved)} formatter={compact} {...chartAxes(p)} {...chartHeader(p)} {...chartNote(p)} />,
    code: (p) => bool(p.annotations) ? jsx("AreaChart", { data: "{team}", index: q("month"), series: '{[{ key: "people", label: "People" }]}', curved: p.curved ? undefined : "{false}", ...chartAxesCode(p), ...chartHeaderCode(p),
      annotations: `{[\n    { x: "Nov '22", label: "Ada takes over", color: "success", marker: <Avatar name="Ada Lovelace" src="/ada.jpg" size="xs" /> },\n    { x: "Nov '22", x2: "Jan '24", color: "success", fade: "end" },\n    { x: "Feb '24", label: "Hiring freeze", color: "danger", marker: <span style={{ translate: "-25%" }}><Icon name="flagTriangleLeft" /></span> },\n  ]}` }) : jsx("AreaChart", { data: "{traffic}", index: q("day"), series: bool(p.single) ? '{[{ key: "organic", label: "Organic search" }]}' : '{[{ key: "organic", label: "Organic search" }, { key: "direct", label: "Direct" }, { key: "referral", label: "Referral" }]}', stacked: bool(p.stacked), curved: p.curved ? undefined : "{false}", legend: p.legend === false ? "{false}" : undefined, ...chartAxesCode(p), ...chartHeaderCode(p) }),
    cssBlocks: ["Chart"], related: ["line-chart", "bar-chart"],
  },
  {
    slug: "donut-chart", name: "DonutChart", group: "Data", description: "Each series' share of the whole as a donut or pie, with an optional figure in the centre.",
    usage: ["Each slice is a series summed over every datum, so it takes the same data and series as the other charts.", "Keep it to a handful of slices; past five or six a bar chart reads better.", "Hover or tab to it and use the arrow keys to step through slices."],
    controls: { ...chartHeaderControls("Devices", "Sessions by device"), variant: { type: "select", options: ["donut", "pie"], default: "donut" }, gap: { type: "boolean", default: true, doc: "A thin line of the surface colour between slices." }, centerValue: { type: "text", default: "10.9K" }, centerLabel: { type: "text", default: "Sessions" }, legend: { type: "boolean", default: true }, legendPosition: { type: "select", options: ["bottom", "right"], default: "bottom", doc: "right: chart on the left, legend stacked beside it with each value." } },
    states: [{ name: "Donut", props: {} }, { name: "Pie", props: { variant: "pie" } }, { name: "No gap", props: { gap: false } }, { name: "Legend on the right", props: { legendPosition: "right" } }],
    extraProps: chartShared.filter((x) => x.name !== "index").concat({ name: "index", type: "string", description: "Labels the rows of the data table." }),
    render: (p) => <DonutChart data={chartDevices} index="period" series={chartDeviceSeries} variant={opt(p.variant, "donut")} gap={bool(p.gap)} legendPosition={opt(p.legendPosition, "bottom")} centerValue={str(p.centerValue) || undefined} centerLabel={str(p.centerLabel) || undefined} formatter={compact} height={200} {...chartHeader(p)} {...chartNote(p)} />,
    code: (p) => jsx("DonutChart", { data: "{[{ desktop: 5840, mobile: 4120, tablet: 960 }]}", index: q("period"), series: '{[{ key: "desktop", label: "Desktop" }, { key: "mobile", label: "Mobile" }, { key: "tablet", label: "Tablet" }]}', variant: p.variant === "pie" ? q("pie") : undefined, legendPosition: p.legendPosition === "right" ? q("right") : undefined, centerValue: p.centerValue ? q(str(p.centerValue)) : undefined, centerLabel: p.centerLabel ? q(str(p.centerLabel)) : undefined, gap: p.gap === false ? "{false}" : undefined, ...chartHeaderCode(p) }),
    cssBlocks: ["Chart"], related: ["bar-chart", "stat-tile"],
  },
  {
    slug: "funnel-chart", name: "FunnelChart", group: "Data", description: "Steps of a process as tapered bars, each with its value and its conversion from the first and previous step.",
    usage: ["Pass the steps in order, usually largest first; each bar narrows to the size of the next one.", "The conversion reads share of the first step, then change from the previous one: \"62% · −18%\".", "Use vertical when the steps read left to right and their labels are short.", "Hover or tab to it and use the arrow keys to step through; screen readers get a summary and a hidden table."],
    controls: { ...chartHeaderControls("Signup funnel", "Last 30 days"), orientation: { type: "select", options: ["horizontal", "vertical"], default: "horizontal" }, showValues: { type: "boolean", default: true, doc: "Each step's value next to its bar. Off, it stays in the tooltip." }, showConversion: { type: "boolean", default: true, doc: "Share of the first step and change from the previous one. Off, it stays in the tooltip." }, color: { type: "select", options: ["--chart-1", "--chart-3", "--chart-6", "--chart-7", "--color-primary"], default: "--chart-1", tsType: "string", doc: "Color of every step without its own. Defaults to --chart-1." }, stepColors: { type: "boolean", doc: "Demo: a color on each step." } },
    states: [{ name: "Signup funnel", props: {} }, { name: "Vertical", props: { orientation: "vertical" } }, { name: "Without conversion", props: { showConversion: false } }],
    extraProps: [{ name: "steps", type: "{ label, value, color? }[]", description: "In order. color overrides the chart's color for that step." }, ...chartShared.filter((x) => ["formatter", "tooltipFormatter", "label", "table", "height"].includes(x.name))],
    render: (p) => <FunnelChart steps={bool(p.stepColors) ? funnelSignup.map((s, i) => ({ ...s, color: `var(--chart-${i + 1})` })) : funnelSignup} orientation={opt(p.orientation, "horizontal")} showValues={p.showValues !== false} showConversion={p.showConversion !== false} color={`var(${opt(p.color, "--chart-1")})`} {...chartHeader(p)} {...(typeof p.height === "number" ? { height: p.height } : {})} />,
    code: (p) => jsx("FunnelChart", { steps: `{[\n${funnelSignup.map((s, i) => `    { label: "${s.label}", value: ${s.value}${bool(p.stepColors) ? `, color: "var(--chart-${i + 1})"` : ""} },`).join("\n")}\n  ]}`, orientation: p.orientation === "vertical" ? q("vertical") : undefined, showValues: p.showValues === false ? "{false}" : undefined, showConversion: p.showConversion === false ? "{false}" : undefined, color: p.color && p.color !== "--chart-1" ? q(`var(${str(p.color)})`) : undefined, ...chartHeaderCode(p) }),
    cssBlocks: ["Funnel chart", "Chart"], related: ["bar-chart", "steps", "stat-tile"],
  },
  {
    slug: "scatter-chart", name: "ScatterChart", group: "Data", description: "Points of one or more series on two value axes, with optional bubble sizes and trend lines.",
    usage: ["Use it to show how two measures relate; for change over time use a LineChart.", "Give points a size to draw bubbles, their area in proportion to it; sizeLabel names it in the tooltip.", "Legend items show and hide their series; the axes stay put.", annotationUsage, "Hover, or tab to the plot and use the arrow keys to move between points from left to right. Screen readers get a summary and a hidden table of every point."],
    controls: { ...chartHeaderControls("Support load", "Accounts by plan type"), ...axisControls, xLabel: { type: "text", default: "Seats", doc: "Name of the x axis, also in the tooltip and data table." }, yLabel: { type: "text", default: "Tickets a month", doc: "Name of the y axis, also in the tooltip and data table." }, showTrend: { type: "boolean", doc: "A least-squares line through each series." }, bubbles: { type: "boolean", doc: "Demo: a size on each point, for open projects." }, annotations: { type: "boolean", tsType: annotationType, doc: annotationDoc.replace("x is a category by name or position in data, y a value", "x and y are values") }, legend: { type: "boolean", default: true, doc: "Defaults to on for two or more series. Its items toggle their series." } },
    states: [{ name: "Default", props: {} }, { name: "Bubbles", props: { bubbles: true } }, { name: "With trend line", props: { showTrend: true } }, { name: "Annotations", description: "A range on the x axis and a limit on the y axis.", props: { annotations: true } }],
    extraProps: [
      { name: "series", type: "{ name, points: { x, y, label?, size? }[], color? }[]", description: "Colors default to the --chart-1 to --chart-8 palette, in order." },
      { name: "sizeLabel", type: "string", default: '"Size"', description: "What size stands for, in the tooltip and data table." },
      { name: "formatter", type: "(value: number) => string", description: "Formats y values in the data table and the summary, and on the axis and in the tooltip unless they have their own." },
      { name: "xFormatter", type: "(value: number) => string", description: "The same for x values." },
      { name: "axisFormatter / tooltipFormatter", type: "(value: number) => string", default: "formatter", description: "Format y values on the axis and in the tooltip." },
      { name: "xAxisFormatter / xTooltipFormatter", type: "(value: number) => string", default: "xFormatter", description: "The same for x values." },
      ...chartShared.filter((x) => ["label", "table", "height"].includes(x.name)),
    ],
    render: (p) => <ScatterChart series={bool(p.bubbles) ? scatterAccounts : scatterAccounts.map((s) => ({ ...s, points: s.points.map(({ label, x, y }) => ({ label, x, y })) }))} sizeLabel="Projects" xLabel={str(p.xLabel) || undefined} yLabel={str(p.yLabel) || undefined} showTrend={bool(p.showTrend)} annotations={bool(p.annotations) ? [{ x: 100, x2: Infinity, label: "Enterprise", color: "primary", fade: "end" }, { y: 40, label: "Limit", color: "danger", marker: <Icon name="triangleAlert" /> }] : undefined} {...chartAxes(p)} {...chartHeader(p)} {...chartNote(p)} />,
    code: (p) => jsx("ScatterChart", { series: `{[\n${scatterAccounts.map((s) => `    { name: "${s.name}", points: [{ x: ${s.points[0].x}, y: ${s.points[0].y}, label: "${s.points[0].label}"${bool(p.bubbles) ? `, size: ${s.points[0].size}` : ""} }, …] },`).join("\n")}\n  ]}`, xLabel: p.xLabel ? q(str(p.xLabel)) : undefined, yLabel: p.yLabel ? q(str(p.yLabel)) : undefined, sizeLabel: bool(p.bubbles) ? q("Projects") : undefined, showTrend: bool(p.showTrend), annotations: bool(p.annotations) ? `{[\n    { x: 100, x2: Infinity, label: "Enterprise", color: "primary", fade: "end" },\n    { y: 40, label: "Limit", color: "danger", marker: <Icon name="triangleAlert" /> },\n  ]}` : undefined, legend: p.legend === false ? "{false}" : undefined, ...chartAxesCode(p), ...chartHeaderCode(p) }),
    cssBlocks: ["Scatter chart", "Chart"], related: ["line-chart", "bar-chart", "heatmap"],
  },
  {
    slug: "heatmap", name: "Heatmap", group: "Data", description: "A grid of cells shaded by value, like a contribution graph: a column per week from dated values, or any rows × columns grid.",
    usage: ["Pass { date, value }[] for a GitHub-style calendar (weekdays as rows, Sunday first, missing days count as 0), or number[][] with rowLabels and columnLabels for any grid.", "Cells shade in steps of one color, mixed into --heatmap-empty-color, so they work on light and dark surfaces.", "Hover or tab to the grid and use the arrow keys to move between cells; screen readers get a summary and a hidden table of every cell.", "Cells keep --heatmap-cell-size and shrink to fit a narrow container."],
    controls: {
      title: { type: "text", default: "Commits, last 17 weeks", tsType: "ReactNode", doc: "Heading above the grid; also its accessible name." },
      description: { type: "text", default: "", tsType: "ReactNode", doc: "Muted line under the title." },
      trailing: { type: "select", options: ["total", "none"], default: "total", tsType: "ReactNode", doc: "Any content at the top right. Demo: the total." },
      layout: { type: "select", options: ["dates", "grid"], default: "dates", doc: "Demo: dated values, or a plain grid of weekdays by hour." },
      color: { type: "select", options: ["--chart-6", "--chart-1", "--chart-3", "--chart-7", "--color-primary"], default: "--chart-6", tsType: "string", doc: "Color of the fullest step. Defaults to --chart-1." },
      steps: { type: "number", default: 5, min: 2, max: 9, doc: "Shades from empty to full, counting the empty one." },
      hideLegend: { type: "boolean", doc: "Hides the Less / More scale." },
    },
    states: [{ name: "Commits, last 17 weeks", props: {} }, { name: "Plain grid", props: { layout: "grid", title: "Busiest hours", description: "Messages by weekday and time", trailing: "none", color: "--chart-1" } }, { name: "No legend", props: { hideLegend: true } }],
    extraProps: [
      { name: "data", type: "{ date, value }[] | number[][]", description: "Dated values laid out a column per week, or rows of values." },
      { name: "rowLabels / columnLabels", type: "string[]", description: "Name a plain grid's cells in the tooltip and table." },
      { name: "formatter", type: "(value: number) => string", description: "Formats tooltip and table values, e.g. n => `${n} commits`." },
      { name: "table", type: "boolean", default: "true", description: "Visually hidden table of every cell." },
      { name: "label", type: "string", description: "Accessible name when there's no title; defaults to a summary." },
    ],
    render: (p) => {
      const grid = p.layout === "grid";
      const total = heatmapCommits.reduce((s, d) => s + d.value, 0);
      return (
        <Heatmap
          data={grid ? heatmapHours : heatmapCommits}
          rowLabels={grid ? heatmapDays : undefined} columnLabels={grid ? heatmapHourLabels : undefined}
          formatter={grid ? (n) => `${n} messages` : commits}
          color={`var(${opt(p.color, "--chart-6")})`} steps={num(p.steps, 5)} hideLegend={bool(p.hideLegend)}
          title={str(p.title) || undefined} description={str(p.description) || undefined}
          trailing={p.trailing === "total" && !grid ? <Text size="sm"><Text as="strong" size="sm" weight="bold" numeric>{total}</Text> <Text as="span" size="sm" tone="muted">commits</Text></Text> : undefined}
        />
      );
    },
    code: (p) => jsx("Heatmap", {
      data: p.layout === "grid" ? "{hours}" : "{commits}",
      rowLabels: p.layout === "grid" ? '{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}' : undefined,
      columnLabels: p.layout === "grid" ? "{hourLabels}" : undefined,
      formatter: p.layout === "grid" ? "{(n) => `${n} messages`}" : "{(n) => `${n} commits`}",
      color: p.color && p.color !== "--chart-1" ? q(`var(${str(p.color)})`) : undefined,
      steps: p.steps !== 5 && p.steps !== undefined ? `{${p.steps}}` : undefined,
      hideLegend: bool(p.hideLegend),
      title: p.title ? q(str(p.title)) : undefined,
      description: p.description ? q(str(p.description)) : undefined,
      trailing: p.trailing === "total" && p.layout !== "grid" ? '{<Text size="sm"><Text as="strong" size="sm" weight="bold">489</Text> <Text as="span" size="sm" tone="muted">commits</Text></Text>}' : undefined,
    }),
    cssBlocks: ["Heatmap", "Chart"], related: ["heatmap-table", "bar-chart", "calendar"],
  },
  {
    slug: "heatmap-table", name: "HeatmapTable", group: "Data", description: "A table of numbers with each cell shaded by its value: activity by weekday and hour, sales by region and month, retention by signup month.",
    usage: ["Pass columns (their headers) and rows of { label, values }. Values show as they are; use formatter for currency, units or percentages.", "Rows can be shorter than the columns, and null leaves a gap.", "For retention, give each row a size and set valueAs=\"percentOfSize\": values stay plain counts and show as a share of their row's size.", "Use scale=\"column\" to compare rows within a column, when one column would otherwise take all the strong color.", "Hover a cell, or tab to the table and use the arrow keys (Home and End for the ends of a row), to pick out its row and column with a tooltip.", "When it doesn't fit it scrolls sideways with the label and size columns in place. They're painted with --chart-surface, so set that to the background behind the table.", "Use Heatmap instead for a compact calendar or grid without numbers in the cells."],
    controls: {
      ...chartHeaderControls("Busiest hours", "Messages by weekday and time"),
      data: { type: "select", options: ["activity", "sales", "retention"], default: "activity", doc: "Demo: messages by weekday and hour, sales by region and month, or retention by signup month." },
      highlight: { type: "select", options: ["none", "rows", "column", "both"], default: "none", tsType: "{ rows?: (number | string | { at, color? })[]; column?: number | string }", doc: "Emphasizes rows, each in its own color, and/or one column, by position or label. The rest dims." },
      scale: { type: "select", options: ["table", "column"], default: "table", doc: "The strongest color is the highest value in the table, or in each column." },
      color: { type: "select", options: ["--chart-1", "--chart-3", "--chart-6", "--chart-7", "--color-primary"], default: "--chart-1", tsType: "string", doc: "Color of the strongest cells. Defaults to --chart-1." },
      showAverage: { type: "boolean", doc: "Adds an Average row, weighted by size when every row has one." },
      hideSize: { type: "boolean", doc: "Hides the size column, which shows when rows have a size." },
    },
    states: [
      { name: "Weekday × hour", props: {} },
      { name: "Region × month", props: { data: "sales", title: "Sales", description: "By region, last 12 months", color: "--chart-3" }, description: "A formatter for currency." },
      { name: "Retention", props: { data: "retention", title: "Retention", description: "People still active each month after joining", showAverage: true }, description: "Rows with a size, values as a percentage of it, and an average weighted by it. Later rows have fewer months." },
      { name: "Highlight", props: { data: "sales", title: "Sales", description: "By region, last 12 months", highlight: "both" }, description: "Two rows in their own colors and one column." },
      { name: "Column scale", props: { data: "retention", title: "Retention", description: "People still active each month after joining", scale: "column" }, description: "Each column shaded on its own, so later months compare too." },
    ],
    extraProps: [
      { name: "rows", type: "{ label: string; values: (number | null)[]; size?: number }[]", description: "One per row. null leaves a gap; size is the total behind the row." },
      { name: "columns", type: "string[] | (index: number) => string", description: "Column headers, or a function naming each by position, e.g. i => `Week ${i + 1}`." },
      { name: "rowHeader", type: "string", description: "Header of the label column." },
      { name: "sizeHeader", type: "string", default: '"Size"', description: 'Header of the size column. When set, the tooltip counts in it too ("670 people").' },
      { name: "valueAs", type: '"value" | "percentOfSize"', default: '"value"', description: "Shows values as they are, or as a percentage of their row's size." },
      { name: "formatter", type: "(value: number) => string", description: "Formats what the cells show: the value, or the percentage with percentOfSize." },
      { name: "label", type: "string", description: "Accessible name when there's no title." },
    ],
    render: (p) => {
      const { props, rows: [first, second], column } = heatmapTable(p);
      return (
        <HeatmapTable {...props} color={`var(${opt(p.color, "--chart-1")})`} scale={opt(p.scale, "table")} showAverage={bool(p.showAverage)} hideSize={bool(p.hideSize)}
          highlight={{ rows: p.highlight === "rows" || p.highlight === "both" ? [first, { at: second, color: "var(--chart-2)" }] : undefined, column: p.highlight === "column" || p.highlight === "both" ? column : undefined }} {...chartHeader(p)} />
      );
    },
    code: (p) => {
      const { code, rows: [first, second], column } = heatmapTable(p);
      const parts = [p.highlight === "rows" || p.highlight === "both" ? `rows: ["${first}", { at: "${second}", color: "var(--chart-2)" }]` : "", p.highlight === "column" || p.highlight === "both" ? `column: "${column}"` : ""].filter(Boolean);
      return jsx("HeatmapTable", {
        ...code,
        highlight: parts.length ? `{{ ${parts.join(", ")} }}` : undefined,
        scale: p.scale === "column" ? q("column") : undefined,
        color: p.color && p.color !== "--chart-1" ? q(`var(${str(p.color)})`) : undefined,
        showAverage: bool(p.showAverage), hideSize: bool(p.hideSize), ...chartHeaderCode(p),
      });
    },
    cssBlocks: ["Heatmap table", "Chart"], related: ["heatmap", "table", "line-chart"],
  },
  {
    slug: "product-card", name: "Product card", group: "Blocks", description: "A recipe, not a component: a product to buy, built from Card, TextPair, Badge, Text and QuantityStepper. Copy it and make it yours.",
    usage: ["There is no ProductCard to import, since shops differ in what a product shows. Copy the code and pass your product in.", "Price and QuantityStepper sit in the Card's footer. The stepper is as wide at 0 as with a quantity, so the price never moves.", "In a grid, use repeat(auto-fill, minmax(240px, 1fr)) for the columns.", "In a cart, where each row has its own remove button, use NumberInput with focusableStepper and itemLabel instead."],
    controls: {},
    render: () => <ProductCardDemo />,
    code: () => productCardCode,
    cssBlocks: ["Card", "Quantity stepper"], related: ["card", "quantity-stepper", "text-pair", "badge"],
  },
  {
    slug: "plan-card", name: "PlanCard", group: "Blocks", description: "A pricing plan: name, price and period, a call to action and the features it includes. Highlight one, mark the current one.",
    usage: ["Wrap 2 to 4 in PlanCards: equal columns that wrap when the row gets narrow.", "Features are strings, or { label, included: false } for one the plan lacks.", "On the current plan, show a disabled actions so the row keeps its rhythm."],
    controls: { billing: { type: "select", options: ["monthly", "yearly"], default: "monthly", doc: "Demo: switches the prices." }, highlighted: { type: "boolean", default: true, doc: "On Pro." }, current: { type: "boolean", default: true, doc: "On Free." }, excluded: { type: "boolean", default: true, doc: "List missing features with a cross." } },
    extraProps: [{ name: "name / description / price / period", type: "ReactNode" }, { name: "features", type: "(string | { label, included? })[]" }, { name: "actions", type: "ReactNode" }, { name: "highlightLabel / currentLabel", type: "ReactNode", default: "\"Popular\" / \"Current plan\"" }],
    render: (p) => {
      const yearly = p.billing === "yearly";
      const x = (label: string) => (bool(p.excluded) ? [{ label, included: false }] : []);
      return (
        <div style={{ width: "100%" }}>
          <PlanCards>
            <PlanCard name="Free" description="For trying things out." price="$0" period="forever" current={bool(p.current)} features={["3 projects", "1 GB storage", ...x("Custom domains"), ...x("SSO")]} actions={<Button block disabled={bool(p.current)}>{p.current ? "Current plan" : "Downgrade"}</Button>} />
            <PlanCard name="Pro" description="For small teams shipping every week." price={yearly ? "$10" : "$12"} period={yearly ? "/ month, billed yearly" : "/ month"} highlighted={bool(p.highlighted)} features={["Unlimited projects", "100 GB storage", "Custom domains", ...x("SSO")]} actions={<Button block variant="fill" color="primary">Upgrade to Pro</Button>} />
            <PlanCard name="Business" description="For companies with security needs." price={yearly ? "$32" : "$40"} period={yearly ? "/ month, billed yearly" : "/ month"} features={["Everything in Pro", "1 TB storage", "SSO and audit log", "Priority support"]} actions={<Button block>Contact sales</Button>} />
          </PlanCards>
        </div>
      );
    },
    code: (p) => `<PlanCards>\n  <PlanCard name="Free" price="$0" period="forever"${p.current ? " current" : ""} features={["3 projects", "1 GB storage"${p.excluded ? ', { label: "SSO", included: false }' : ""}]} actions={<Button block disabled>Current plan</Button>} />\n  <PlanCard name="Pro" price="$12" period="/ month"${p.highlighted ? " highlighted" : ""} features={["Unlimited projects", "Custom domains"]} actions={<Button block variant="fill" color="primary">Upgrade to Pro</Button>} />\n  <PlanCard name="Business" price="$40" period="/ month" features={["Everything in Pro", "SSO and audit log"]} actions={<Button block>Contact sales</Button>} />\n</PlanCards>`,
    cssBlocks: ["Plan card"], related: ["progress", "card"], previewOn: "surface",
  },
  {
    slug: "gauge", name: "Gauge", group: "Data", description: "A value on an open arc between min and max with the value in the center.",
    usage: ["For one figure against a range: storage, a score, a quota. For progress over time use Progress.", "thresholds change the color by value: the last one at or below value wins, e.g. [{ at: 70, color: \"warning\" }, { at: 90, color: \"danger\" }].", "Screen readers get a meter with its value; set label to name it, e.g. \"Storage\".", "Size the arc with --gauge-size-*; --gauge-thickness is in units of a 100-wide box, so it scales with the size."],
    controls: {
      value: { type: "number", default: 46, min: 0, max: 100 },
      size: { type: "select", options: SIZES, default: "md" },
      color: { type: "select", options: COLORS, default: "default" },
      thresholds: { type: "boolean", doc: "Demo: warning from 70, danger from 90." },
      ticks: { type: "boolean", default: true, doc: "Tick marks along the unfilled part instead of a solid track. A number sets how many." },
      unit: { type: "text", default: "%" },
      center: { type: "select", options: ["value", "custom", "icon", "none"], default: "value", tsType: "ReactNode", doc: "Replaces the value and unit, e.g. with text or an Icon; null leaves the center empty." },
      label: { type: "text", default: "Storage" },
    },
    states: [
      { name: "Default", props: {} },
      { name: "Thresholds", props: { value: 82, thresholds: true }, description: "Turns warning from 70 and danger from 90." },
      { name: "No ticks", props: { ticks: false, color: "primary", value: 64 } },
      { name: "Custom center", props: { center: "custom", size: "lg", value: 72 } }, { name: "Icon center", props: { center: "icon", value: 58, color: "primary", label: "Battery" }, description: "An Icon in the center, sized from the gauge." },
      { name: "Small", props: { size: "sm", value: 30 } },
    ],
    extraProps: [{ name: "min / max", type: "number", default: "0 / 100" }, { name: "thresholds", type: "{ at: number; color }[]", description: "Color by value; the last entry at or below value wins over color." }, { name: "formatter", type: "(value: number) => string", description: "Formats the value in the center and for screen readers." }],
    render: (p) => {
      const value = num(p.value, 46);
      const center = p.center === "custom" ? <><Text size="title" numeric>{value}</Text><Text size="xs" tone="muted">of 100 GB</Text></> : p.center === "icon" ? <span style={{ "--icon-size": "calc(var(--gauge-size) * 0.3)" } as CSSProperties}><Icon name="batteryMedium" /></span> : p.center === "none" ? null : undefined;
      return <Gauge value={value} size={opt(p.size, "md")} color={opt(p.color, "default")} thresholds={bool(p.thresholds) ? [{ at: 70, color: "warning" }, { at: 90, color: "danger" }] : undefined} ticks={bool(p.ticks)} unit={str(p.unit) || undefined} center={center} label={str(p.label) || undefined} />;
    },
    code: (p) => {
      const g = jsx("Gauge", { value: `{${num(p.value, 46)}}`, size: p.size !== "md" ? q(str(p.size)) : undefined, color: p.color !== "default" ? q(str(p.color)) : undefined, thresholds: p.thresholds ? '{[{ at: 70, color: "warning" }, { at: 90, color: "danger" }]}' : undefined, ticks: p.ticks ? undefined : "{false}", unit: p.unit ? q(str(p.unit)) : undefined, center: p.center === "custom" ? "{<><Text size=\"title\" numeric>72</Text><Text size=\"xs\" tone=\"muted\">of 100 GB</Text></>}" : p.center === "icon" ? "{<Icon name=\"batteryMedium\" />}" : p.center === "none" ? "{null}" : undefined, label: p.label ? q(str(p.label)) : undefined });
      return g;
    },
    cssBlocks: ["Gauge"], related: ["progress", "circular-progress", "donut-chart"],
  },
  {
    slug: "filter-bar", name: "FilterBar", group: "Inputs", description: "Search plus filter chips for a list or table. Each chip opens a popover to edit it; add filters from a menu and clear them all.",
    usage: ["Controlled: filters is an array of { field, values } and onChange gets the next array.", "Fields with options get a checkbox list; pass editor for anything else, e.g. a Calendar for dates.", "Adding a filter opens its editor right away; one left empty when the editor closes is dropped.", "The row is a search landmark, and the active count is announced as it changes."],
    controls: { search: { type: "select", options: ["leading", "trailing", "none"], default: "leading", doc: "Where the search field sits; none leaves out search and onSearchChange." }, preset: { type: "boolean", default: true, doc: "Start with two filters applied." }, trailing: { type: "boolean", doc: "ReactNode at the end of the row, e.g. a sort menu." } },
    states: [{ name: "With filters", props: {} }, { name: "Empty", props: { preset: false } }, { name: "Search trailing", props: { search: "trailing" } }, { name: "No search", props: { search: "none" } }],
    extraProps: [{ name: "fields", type: "FilterField[]", description: "{ key, label, icon?, options?, editor?: (values, onChange, close) => ReactNode, summary?: (values) => ReactNode }" }, { name: "filters / onChange", type: "Filter[] / (filters) => void", description: "Filter: { field, values: string[] }." }, { name: "search / onSearchChange / searchPlaceholder", type: "string / (search) => void", description: "Leave out search and onSearchChange for no search field." }, { name: "searchPosition", type: "\"leading\" | \"trailing\"", default: "\"leading\"", description: "Search before the Filter button, or at the end of the row with trailing." }, { name: "size", type: "\"sm\" | \"md\"", default: "\"sm\"" }, { name: "addLabel", type: "string", default: "\"Filter\"" }],
    render: (p) => <FilterBarDemo key={String(bool(p.preset))} p={p} />,
    code: (p) => `const fields: FilterField[] = [\n  { key: "status", label: "Status", icon: "circleDashed", options: statuses },\n  { key: "assignee", label: "Assignee", icon: "user", options: people },\n  { key: "due", label: "Due", icon: "calendar", editor: (values, onChange, close) => <Calendar value={values[0] ? new Date(values[0]) : null} onChange={(d) => { onChange([toISODate(d)]); close(); }} /> },\n];\nconst [filters, setFilters] = useState<Filter[]>([]);\n\n` + jsx("FilterBar", { fields: "{fields}", filters: "{filters}", onChange: "{setFilters}", search: p.search !== "none" ? "{search}" : undefined, onSearchChange: p.search !== "none" ? "{setSearch}" : undefined, searchPosition: p.search === "trailing" ? "\"trailing\"" : undefined, trailing: p.trailing ? "{<Dropdown size=\"sm\" variant=\"ghost\" label=\"Sort\">…</Dropdown>}" : undefined }),
    cssBlocks: ["Filter bar"], related: ["popover", "token-input", "dropdown", "table"],
  },
  {
    slug: "mail-compose", name: "MailCompose", group: "Content", description: "An email draft in a card: From, To, Cc, Bcc, subject and body as flat rows, with any row before them, and attachments and actions below.",
    usage: ["Recipients are a TokenInput: pass recipients for suggestions; typed addresses are accepted too. Give a token an Avatar as its icon.", "Cc and Bcc buttons sit at the end of the To row; each adds its row below To. Rows that start with recipients show from the start.", "from takes plain text for a fixed sender or a Select to choose one.", "subject and body are controlled with onSubjectChange and onBodyChange, or start from defaultSubject and defaultBody. readOnly shows the draft without editing.", "prepend puts any row before the fields, such as a choice of drafts; actions go under the body, at the start.", "variables turns the body into a template: it stores {{first_name}} and shows a token with the label. Type { or use Insert variable to add one; text that already has them shows tokens too. Fill them in with fillVariables(body, { first_name: \"Ada\" }).", "A long body scrolls past --mail-compose-body-max-height (or bodyMaxHeight), with attachments and actions always in view.", "attachments work as in Composer: onAttach opens your file picker, onFiles takes files dropped on the card."],
    controls: { from: { type: "select", options: ["none", "fixed", "select"], default: "none", doc: "No From row, a fixed address or a Select." }, ccBcc: { type: "boolean", default: true, doc: "Cc and Bcc buttons on the To row." }, readOnly: { type: "boolean", doc: "No editing." }, drafts: { type: "boolean", default: true, doc: "A row of draft choices in prepend." }, actions: { type: "boolean", default: true, doc: "Send now, Schedule and Copy." }, variables: { type: "boolean", doc: "A template body, with variables to insert." }, attachments: { type: "boolean", doc: "Files to remove, reorder and add." }, longBody: { type: "boolean", doc: "Demo: enough text to scroll." } },
    states: [{ name: "Draft", props: {} }, { name: "With From", props: { from: "select", drafts: false } }, { name: "Variables", props: { variables: true, attachments: true, drafts: false }, description: "An email template with files. Type { or use Insert variable: the body stores {{first_name}} and shows its label, and Backspace removes it whole. Attach or drop files to add them." }, { name: "Long body", props: { longBody: true, drafts: false }, description: "The body scrolls and the actions stay. A line shows above them while there is more text underneath." }, { name: "Read-only", props: { readOnly: true, drafts: false, actions: false, from: "fixed" } }],
    extraProps: [{ name: "from", type: "ReactNode", description: "Sender row above To: text or a Select." }, { name: "to / defaultTo / onToChange", type: "TokenItem[]", description: "Recipients." }, { name: "cc, bcc (+ default, onChange)", type: "TokenItem[]", description: "Same shape as to." }, { name: "recipients", type: "Option[]", description: "Suggestions while typing a recipient." }, { name: "subject / defaultSubject / onSubjectChange", type: "string" }, { name: "body / defaultBody / onBodyChange", type: "string" }, { name: "variables", type: "Option[]", description: "Variables for the body, stored as {{value}} and shown as tokens with their label. Adds the { menu and the Insert variable button." }, { name: "bodyMaxHeight", type: "string | number", default: "var(--mail-compose-body-max-height)", description: "The body scrolls past this height." }, { name: "attachments / onRemoveAttachment / onReorderAttachments / onRetryAttachment", type: "AttachmentData[] / (id) => void / (ids) => void / (id) => void", description: "Files between the body and the actions." }, { name: "onAttach", type: "() => void", description: "Shows an attach button next to the actions." }, { name: "onFiles / accept", type: "(files: File[]) => void / string", description: "Makes the card a drop target." }, { name: "prepend", type: "ReactNode", description: "Any row before the fields." }, { name: "actions", type: "ReactNode", description: "Buttons under the body, at the start." }],
    render: (p) => <div style={{ width: "100%", maxWidth: 640, marginInline: "auto" }}><MailComposeDemo key={`${bool(p.variables)}-${bool(p.attachments)}-${bool(p.longBody)}`} p={p} /></div>,
    code: (p) => jsx("MailCompose", { from: p.from === "select" ? '{<Select size="sm" look="button" aria-label="From" options={addresses} />}' : p.from === "fixed" ? q("Alex Kim <alex@work.com>") : undefined, defaultTo: '{[{ value: "sam@example.com", label: "Sam Carter", icon: <Avatar name="Sam Carter" size="xs" /> }]}', hideCcBcc: p.ccBcc === false, defaultSubject: q(p.variables ? "Your plan renews soon" : "Quick question on Friday's deadline"), body: "{body}", onBodyChange: "{setBody}", variables: p.variables ? '{[{ value: "first_name", label: "First name" }, { value: "company", label: "Company" }]}' : undefined, attachments: p.attachments ? "{files}" : undefined, onRemoveAttachment: p.attachments ? "{remove}" : undefined, onReorderAttachments: p.attachments ? "{reorder}" : undefined, onAttach: p.attachments ? "{openFilePicker}" : undefined, onFiles: p.attachments ? "{addFiles}" : undefined, readOnly: p.readOnly === true, prepend: p.drafts === false ? undefined : '{drafts.map((d, i) => (\n    <ToggleButton key={d.key} variant="ghost" pressed={draft === i} onPressedChange={() => pick(i)} leading={<Kbd>{d.key}</Kbd>}>{d.label}</ToggleButton>\n  ))}', actions: p.actions === false ? undefined : '{<>\n    <Button variant="fill" color="primary" icon="send">Send now</Button>\n    <Button icon="clock">Schedule</Button>\n    <Button variant="ghost" icon="copy" aria-label="Copy" />\n  </>}' }),
    cssBlocks: ["MailCompose", "Mentions"], related: ["token-input", "textarea", "composer", "attachment-list"],
  },
  {
    slug: "tilt", name: "Tilt", group: "Content", description: "Wraps anything, like a Card, and leans it toward the cursor in 3D while the mouse is over it.",
    usage: ["intensity is the most it leans, in degrees, with the cursor at an edge. Keep it small (4–12) for cards.", "Mouse only: touch and pen leave it flat, and so does reduced motion.", "The depth comes from the --tilt-perspective token; smaller is more dramatic."],
    controls: { intensity: { type: "number", default: 8, min: 1, max: 30, step: 1, doc: "Degrees at the edge." } },
    extraProps: [{ name: "children", type: "ReactNode", description: "What leans, e.g. a Card or an image." }],
    render: (p) => <Tilt intensity={num(p.intensity, 8)}><Card style={{ width: 280 }} title="Pro plan" description="Hover me and move the cursor around." trailing={<Badge color="success">Popular</Badge>}><Text size="title">$24<Text as="span" tone="muted"> / month</Text></Text></Card></Tilt>,
    code: (p) => `<Tilt${num(p.intensity, 8) === 8 ? "" : ` intensity={${num(p.intensity, 8)}}`}>\n  <Card title="Pro plan" description="Hover me and move the cursor around.">…</Card>\n</Tilt>`,
    cssBlocks: ["Tilt"], related: ["card", "image-viewer"],
  },
  {
    slug: "compare-slider", name: "CompareSlider", group: "Data", description: "Two versions of the same image, one over the other, with a divider to drag between them.",
    usage: ["Pass before and after as images (or any content) with the same proportions; after sets the size.", "Drag the divider, click anywhere to jump there, or focus it and use the arrow keys, Home and End.", "Labels are optional chips in the top corners, and each hides as its side is covered."],
    controls: { labels: { type: "boolean", default: true, doc: "Before and After chips." }, defaultValue: { type: "number", default: 50, min: 0, max: 100, doc: "Starting divider position, 0 to 100." } },
    extraProps: [{ name: "before / after", type: "ReactNode", description: "The two sides, usually <img> elements." }, { name: "beforeLabel / afterLabel", type: "ReactNode" }, { name: "value / onValueChange", type: "number / (value) => void", description: "Controlled divider position." }, { name: "aria-label", type: "string", default: "\"Comparison position\"" }],
    render: (p) => (
      <CompareSlider key={num(p.defaultValue, 50)} defaultValue={num(p.defaultValue, 50)}
        /* eslint-disable-next-line @next/next/no-img-element */
        before={<img src="/images/valley.jpg" alt="The valley in black and white" style={{ filter: "grayscale(1)" }} />}
        /* eslint-disable-next-line @next/next/no-img-element */
        after={<img src="/images/valley.jpg" alt="The valley in color" />}
        beforeLabel={bool(p.labels) ? "Before" : undefined} afterLabel={bool(p.labels) ? "After" : undefined} />
    ),
    code: (p) => jsx("CompareSlider", { before: '{<img src="/before.jpg" alt="Before" />}', after: '{<img src="/after.jpg" alt="After" />}', beforeLabel: bool(p.labels) ? q("Before") : undefined, afterLabel: bool(p.labels) ? q("After") : undefined, defaultValue: num(p.defaultValue, 50) !== 50 ? `{${num(p.defaultValue, 50)}}` : undefined }),
    cssBlocks: ["CompareSlider"], related: ["image-viewer", "slider"],
  },
  {
    slug: "image-viewer", name: "ImageViewer", group: "Data", description: "Image thumbnails that open a lightbox: the image grows from its thumbnail to full size, with arrows, swipe and captions for a gallery.",
    usage: ["One image or many: with several, the viewer adds previous and next arrows, the Left and Right keys, swipe on touch and an n / total counter.", "Escape, the close button or a click on the backdrop closes it, and the image shrinks back into its thumbnail; focus returns there too.", "aspect crops the thumbnails to one shape; auto keeps each image's own proportions, best for a single image.", "Pass a smaller thumbnail file for big photos; the full src loads when the viewer opens."],
    controls: { gallery: { type: "boolean", default: true, doc: "Four images instead of one." }, size: { type: "select", options: ["sm", "md", "lg"], default: "md" }, aspect: { type: "select", options: ["square", "landscape", "portrait", "auto"], default: "square" }, captions: { type: "boolean", default: true, doc: "Captions under each image in the viewer." } },
    states: [{ name: "Gallery", props: {} }, { name: "Single image", props: { gallery: false, size: "lg", aspect: "auto" } }, { name: "Landscape row", props: { aspect: "landscape", size: "sm" } }],
    extraProps: [{ name: "images", type: "ImageViewerImage[]", description: "{ src, alt, thumbnail?, caption? }" }],
    render: (p) => {
      const images: ImageViewerImage[] = [
        { src: "/images/fjord.jpg", alt: "A fjord between steep cliffs under a blue sky" },
        { src: "/images/valley.jpg", alt: "Granite cliffs over a pine forest and a still river" },
        { src: "/images/pug.jpg", alt: "A pug wrapped in a striped blanket on a forest path" },
        { src: "/images/strawberries.jpg", alt: "Rows of ripe strawberries" },
      ];
      return <ImageViewer images={(bool(p.gallery) ? images : images.slice(0, 1)).map((img) => (bool(p.captions) ? img : { ...img, caption: undefined }))} size={opt(p.size, "md")} aspect={opt(p.aspect, "square")} />;
    },
    code: (p) => `<ImageViewer\n  images={[\n    { src: "/images/fjord.jpg", alt: "A fjord between steep cliffs"${p.captions ? '' : ""} },${p.gallery ? `\n    { src: "/images/valley.jpg", alt: "Granite cliffs over a pine forest"${p.captions ? '' : ""} },\n    …` : ""}\n  ]}${p.size !== "md" ? `\n  size="${str(p.size)}"` : ""}${p.aspect !== "square" ? `\n  aspect="${str(p.aspect)}"` : ""}\n/>`,
    cssBlocks: ["ImageViewer"], related: ["attachment", "modal"],
  },
  {
    slug: "carousel", name: "Carousel", group: "Blocks", description: "Scrolls a row of any items, one or several at a time, with buttons, dots, mouse drag and arrow keys.",
    usage: ["Each child is a slide. Native scroll with snap, so touch swipe and trackpads just work; mouse users can drag with a throw.", "perView shows n slides at once; minItemWidth fits as many as the width allows instead.", "Focus the row and use Left and Right, Home and End. Dots and buttons step one slide.", "The active dot moves with the scroll. With autoplay it fills over the interval, then the next slide comes in.", "Autoplay pauses on hover and focus, has a stop button, and never runs under reduced motion. The live region announces changes only while it is not playing.", "paused holds autoplay from outside, for a page-level \"Pause motion\" button.", "loop=\"seamless\" repeats some slides at both ends as copies hidden from assistive tech, so avoid ids inside the slides. Every slide can come first, so there is a dot for each.", "For a continuously moving row without controls, use Marquee."],
    controls: {
      perView: { type: "number", default: 1, min: 1, max: 4, doc: "Slides visible at once." },
      minItemWidth: { type: "number", default: 0, min: 0, max: 400, step: 20, doc: "px. Fit as many slides as possible this wide; overrides perView." },
      loop: { type: "select", options: ["false", "true", "seamless"], default: "false" },
      autoplay: { type: "boolean", doc: "Advance every interval ms." },
      interval: { type: "number", default: 5000, min: 1000, max: 10000, step: 500 },
      paused: { type: "boolean", doc: "Hold autoplay, like its stop button does." },
      buttonsPosition: { type: "select", options: ["end", "sides"], default: "end", doc: "sides: previous and next on either side of the slides, dots centred below." },
      hideDots: { type: "boolean", doc: "Hide the dots." },
    },
    states: [
      { name: "One at a time", props: {} },
      { name: "Several at a time", props: { perView: 3 } },
      { name: "Responsive", props: { minItemWidth: 180 }, description: "As many slides at least 180px wide as fit." },
      { name: "Autoplay", props: { autoplay: true, loop: "true" } },
      { name: "Seamless loop", props: { loop: "seamless", perView: 3 }, description: "Next on the last slide keeps moving forward into the first, and previous the other way." },
      { name: "Buttons on the sides", props: { buttonsPosition: "sides" } },
    ],
    extraProps: [{ name: "loop", type: "boolean | \"seamless\"", default: "false", description: "Wrap from the last slide to the first and back. true scrolls all the way back; seamless keeps moving the same way." }, { name: "index / onIndexChange", type: "number / (index) => void", description: "Controlled index of the first visible slide, from 0." }, { name: "defaultIndex", type: "number", default: "0" }, { name: "aria-label", type: "string", default: "\"Carousel\"" }, { name: "children", type: "ReactNode", description: "One child per slide." }],
    render: (p) => (
      <div style={{ width: "100%", maxWidth: 560, marginInline: "auto" }}>
        <Carousel key={`${p.perView}-${p.minItemWidth}`} perView={num(p.perView, 1)} minItemWidth={num(p.minItemWidth, 0) || undefined} loop={p.loop === "seamless" ? "seamless" : p.loop === "true"} autoplay={bool(p.autoplay)} interval={num(p.interval, 5000)} paused={bool(p.paused)} buttonsPosition={opt(p.buttonsPosition, "end")} hideDots={bool(p.hideDots)} aria-label="Destinations">
          {carouselSlides.map((s) => (
            <Card key={s.title} title={s.title} description={s.description} titleSize="md">
              <div style={{ aspectRatio: "2 / 1", borderRadius: "var(--radius)", background: `linear-gradient(135deg, hsl(${s.hue} 70% 60%), hsl(${s.hue + 40} 70% 45%))` }} />
            </Card>
          ))}
        </Carousel>
      </div>
    ),
    code: (p) => jsx("Carousel", { perView: !num(p.minItemWidth, 0) && num(p.perView, 1) !== 1 ? `{${num(p.perView, 1)}}` : undefined, minItemWidth: num(p.minItemWidth, 0) ? `{${num(p.minItemWidth, 0)}}` : undefined, loop: p.loop === "seamless" ? q("seamless") : p.loop === "true", autoplay: bool(p.autoplay), interval: bool(p.autoplay) && num(p.interval, 5000) !== 5000 ? `{${num(p.interval, 5000)}}` : undefined, paused: bool(p.paused), buttonsPosition: opt(p.buttonsPosition, "end") !== "end" ? q(opt(p.buttonsPosition, "end")) : undefined, hideDots: bool(p.hideDots), "aria-label": q("Destinations") }, ["{places.map((place) => (\n  <Card key={place.id} title={place.title} description={place.description}>…</Card>\n))}"]),
    cssBlocks: ["Carousel"], related: ["marquee", "card", "pagination"],
  },
  {
    slug: "marquee", name: "Marquee", group: "Blocks", description: "A seamless, continuously moving row or column of any items, like customer logos or photos.",
    usage: ["The items are duplicated for the loop; the copies are hidden from assistive tech. Use it for decorative or non-essential content.", "Pauses on hover and focus. Under reduced motion it stands still and the items scroll instead.", "Vertical fills the height of its container, so give that a height. Images and videos take the full width and keep their own proportions.", "Motion that runs for more than five seconds needs a way to stop it (WCAG 2.2.2): drive paused from one \"Pause motion\" button for the whole page.", "Videos with autoPlay, muted and loop play in the copies too. Each one stops while it is off screen, while the marquee is paused and under reduced motion.", "For slides with buttons, dots and an index, use Carousel."],
    controls: {
      speed: { type: "number", default: 50, min: 10, max: 200, step: 10, doc: "px per second." },
      orientation: { type: "select", options: ["horizontal", "vertical"], default: "horizontal", doc: "vertical: a column that fills the height of its container." },
      direction: { type: "select", options: ["left", "right", "up", "down"], default: "left", doc: "left or right in a row, up or down in a column." },
      fade: { type: "boolean", default: true },
      paused: { type: "boolean", doc: "Stop the motion and any videos inside." },
    },
    states: [{ name: "Logos", props: {}, description: "Hover to pause." }, { name: "Reversed", props: { direction: "right" } }, { name: "Photo columns", props: { orientation: "vertical", direction: "up", speed: 30 }, description: "Three vertical marquees, the middle one moving the other way, with one button that pauses them all." }],
    extraProps: [{ name: "direction", type: "\"left\" | \"right\" | \"up\" | \"down\"", default: "\"left\", or \"up\" when vertical", description: "left or right in a row, up or down in a column." }, { name: "fade", type: "boolean", default: "true, or false when vertical", description: "Fade the items out at the start and end edges, over --marquee-fade." }, { name: "gap", type: "number | string", default: "var(--marquee-gap)", description: "Space between items, and between the last and the first. px, or any CSS length." }, { name: "aria-label", type: "string", default: "\"Marquee\"" }, { name: "children", type: "ReactNode", description: "One child per item." }],
    render: (p) => p.orientation === "vertical" ? <MarqueeColumnsDemo key={String(bool(p.paused))} p={p} /> : (
      <div style={{ width: "100%", maxWidth: 560, marginInline: "auto" }}>
        <Marquee speed={num(p.speed, 50)} direction={opt(p.direction, "left")} fade={bool(p.fade)} paused={bool(p.paused)} aria-label="Customers">
          {carouselLogos.map(([icon, name]) => <span key={name} className="row" style={{ color: "var(--color-text-muted)" }}><Icon name={icon} /><Text size="lg" weight="medium">{name}</Text></span>)}
        </Marquee>
      </div>
    ),
    code: (p) => p.orientation === "vertical" ? marqueeColumnsCode(p) : jsx("Marquee", { speed: num(p.speed, 50) !== 50 ? `{${num(p.speed, 50)}}` : undefined, direction: p.direction === "right" || p.direction === "down" ? q("right") : undefined, fade: p.fade ? undefined : "{false}", paused: bool(p.paused), "aria-label": q("Customers") }, ["{logos.map((logo) => <img key={logo.name} src={logo.src} alt={logo.name} />)}"]),
    cssBlocks: ["Marquee"], related: ["carousel"],
  },
  {
    slug: "waveform", name: "Waveform", group: "Media", description: "An audio waveform as rounded bars, the played part in the accent color. Seekable like a slider: click, drag or use the arrow keys.",
    usage: ["Pass peaks (numbers from 0 to 1) when the server already has them; pass src to decode the file in the browser with the Web Audio API into bars bars.", "value and max are in any unit, usually seconds of a duration; formatValue tells screen readers the position, e.g. \"0:12 of 0:30\".", "AudioPlayer uses it as its scrubber; use it on its own for custom players or a static preview.", "Recolor with --waveform-color and --waveform-progress-color."],
    controls: { readOnly: { type: "boolean", doc: "No seeking: every bar in the accent color." }, source: { type: "select", options: ["peaks", "src"], default: "peaks", doc: "peaks: number[] (0 to 1). src: an audio URL decoded in the browser." }, bars: { type: "number", default: 48, min: 8, max: 160, doc: "Bars decoded from src." }, defaultValue: { type: "number", default: 0.35, min: 0, max: 1, step: 0.05 }, size: { type: "select", options: SIZES, default: "md" } },
    states: [{ name: "Peaks", props: {} }, { name: "Decoded from src", props: { source: "src", bars: 64, size: "lg" } }, { name: "Small", props: { size: "sm" } }, { name: "Read-only", props: { readOnly: true } }],
    extraProps: [{ name: "peaks", type: "number[]", description: "Bar heights from 0 to 1, drawn as given. Wins over src." }, { name: "src", type: "string", description: "Audio file to fetch and decode." }, { name: "value / onChange", type: "number / (value: number) => void", description: "Controlled position; leave value out for uncontrolled." }, { name: "max", type: "number", default: "1" }, { name: "step", type: "number", default: "max / 20", description: "Arrow key step; Page Up and Down take two." }, { name: "formatValue", type: "(value: number) => string", description: "aria-valuetext. Defaults to a percentage." }, { name: "aria-label", type: "string", default: "\"Seek\"" }],
    render: (p) => <div style={{ width: "100%", maxWidth: 360 }}><Waveform key={`${p.source}${p.defaultValue}`} peaks={p.source === "src" ? undefined : SAMPLE_PEAKS} src={p.source === "src" ? SAMPLE_AUDIO : undefined} bars={num(p.bars, 48)} defaultValue={num(p.defaultValue, 0.35)} size={opt(p.size, "md")} readOnly={bool(p.readOnly)} /></div>,
    code: (p) => jsx("Waveform", { peaks: p.source === "src" ? undefined : "{peaks}", src: p.source === "src" ? q("/voice-note.mp3") : undefined, bars: p.source === "src" && num(p.bars, 48) !== 48 ? `{${num(p.bars, 48)}}` : undefined, value: "{position}", onChange: "{setPosition}", size: p.size !== "md" ? q(str(p.size)) : undefined, readOnly: bool(p.readOnly) || undefined }),
    cssBlocks: ["Waveform"], related: ["audio-player", "slider", "sparkline"],
  },
  {
    slug: "audio-player", name: "AudioPlayer", group: "Media", description: "Play and pause, a Waveform to scrub, the time, and optional speed and download, on a native audio element. Small enough for a voice message.",
    usage: ["The waveform previews the whole file before it plays: from peaks if you have them, otherwise decoded from src.", "Space plays and pauses while focus is in the player; on the waveform, arrows seek 5 seconds and Home and End jump to the ends.", "Only one player plays at a time: starting one pauses the others on the page.", "It has no box of its own, so it sits as is in a chat bubble, a card or a list row."],
    controls: { size: { type: "select", options: SIZES, default: "md" }, speed: { type: "boolean", default: true, doc: "Button that cycles 1×, 1.5× and 2×." }, download: { type: "boolean", doc: "true, or a file name." }, peaks: { type: "boolean", doc: "Precomputed peaks instead of decoding the file." }, context: { type: "select", options: ["none", "message", "card"], default: "none", doc: "Demo only: where it sits." } },
    states: [{ name: "Default", props: {} }, { name: "Voice message", props: { context: "message", size: "sm" } }, { name: "In a card", props: { context: "card", download: true } }],
    extraProps: [{ name: "src", type: "string", description: "The audio file." }, { name: "peaks", type: "number[]", description: "Bar heights (0 to 1) for the preview." }, { name: "bars", type: "number", default: "40", description: "Bars decoded from src when there are no peaks." }, { name: "download", type: "boolean | string", description: "A string sets the file name." }, { name: "label", type: "string", default: "\"Audio\"", description: "Accessible name of the player." }],
    render: (p) => {
      const player = <AudioPlayer src={SAMPLE_AUDIO} peaks={bool(p.peaks) ? SAMPLE_PEAKS : undefined} size={opt(p.size, "md")} speed={bool(p.speed)} download={bool(p.download) ? "melody.mp3" : undefined} />;
      if (p.context === "message") return <div style={{ width: "100%", display: "flex", flexDirection: "column" }}><Message direction="outgoing" time={new Date(2026, 8, 4, 9, 12)}>{player}</Message></div>;
      if (p.context === "card") return <Card title="Interview recording" description="Ada Lovelace · Sep 4" style={{ width: "100%", maxWidth: 420, marginInline: "auto" }}>{player}</Card>;
      return <div style={{ width: "100%", maxWidth: 420, marginInline: "auto" }}>{player}</div>;
    },
    code: (p) => jsx("AudioPlayer", { src: q("/voice-note.mp3"), peaks: bool(p.peaks) ? "{peaks}" : undefined, size: p.size !== "md" ? q(str(p.size)) : undefined, speed: bool(p.speed), download: bool(p.download) ? q("voice-note.mp3") : undefined }),
    cssBlocks: ["Audio player", "Waveform"], related: ["waveform", "video-player", "message"],
  },
  {
    slug: "video-player", name: "VideoPlayer", group: "Media", description: "A native video with custom controls over it: play, seek, time, volume, speed, captions, picture-in-picture and fullscreen. The controls fade while playing.",
    usage: ["Click the video or press Space or K to play and pause. J and L jump 10 seconds, the arrows 5, M mutes, F goes fullscreen and C toggles captions, while focus is anywhere in the player.", "The controls fade after the pointer rests while playing and come back on movement or keyboard focus.", "Captions show a button when tracks has a WebVTT file; picture-in-picture and fullscreen only show where the browser supports them.", "It is 16:9 by default; set --video-player-aspect-ratio for other shapes.", "autoplay plays muted while at least half the player is in view and pauses when it scrolls away; the user can unmute. Under prefers-reduced-motion it stays paused on the poster.", "hideTrack drops the control bar for a minimal player: click the video or press Space or Enter to play and pause, and the corner button restarts it."],
    controls: { poster: { type: "boolean", default: true, doc: "Image shown before it plays." }, captions: { type: "boolean", default: true, doc: "A WebVTT captions track." }, muted: { type: "boolean", doc: "No sound and no volume controls." }, autoplay: { type: "boolean", doc: "Plays muted while in view." }, hideSpeed: { type: "boolean" }, hidePip: { type: "boolean" }, hideFullscreen: { type: "boolean" }, hideTrack: { type: "boolean", doc: "No control bar; click to play and pause, with a restart button." } },
    states: [{ name: "Default", props: {} }, { name: "Muted autoplay", props: { muted: true, autoplay: true, captions: false }, description: "Plays silently while in view, like a looping preview." }, { name: "Minimal", props: { hideTrack: true, captions: false }, description: "hideTrack: no control bar, a big play button while paused and a restart button." }],
    extraProps: [{ name: "src", type: "string", description: "The video file." }, { name: "poster", type: "string" }, { name: "tracks", type: "{ src, label, srcLang, default? }[]", description: "Captions files. The button toggles the default one, or the first." }, { name: "label", type: "string", default: "\"Video\"", description: "Accessible name of the player." }],
    render: (p) => <div style={{ width: "100%", maxWidth: 640 }}><VideoPlayer src={SAMPLE_VIDEO} poster={bool(p.poster) ? "/media/sample-video-poster.jpg" : undefined} tracks={bool(p.captions) ? [{ src: "/media/sample-video.vtt", label: "English", srcLang: "en" }] : undefined} muted={bool(p.muted)} autoplay={bool(p.autoplay)} hideSpeed={bool(p.hideSpeed)} hidePip={bool(p.hidePip)} hideFullscreen={bool(p.hideFullscreen)} hideTrack={bool(p.hideTrack)} /></div>,
    code: (p) => jsx("VideoPlayer", { src: q("/intro.mp4"), poster: bool(p.poster) ? q("/intro.jpg") : undefined, tracks: bool(p.captions) ? '{[{ src: "/intro.en.vtt", label: "English", srcLang: "en" }]}' : undefined, muted: bool(p.muted), autoplay: bool(p.autoplay), hideSpeed: bool(p.hideSpeed), hidePip: bool(p.hidePip), hideFullscreen: bool(p.hideFullscreen), hideTrack: bool(p.hideTrack) }),
    cssBlocks: ["Video player", "Slider"], related: ["audio-player", "slider", "spinner"],
  },
];

export const groups = Array.from(new Set(registry.map((e) => e.group)));
export const bySlug = (slug: string) => registry.find((e) => e.slug === slug);
export type { ReactNode };
