"use client";

import dynamic from "next/dynamic";
import { Confirmer, Text, Toaster } from "@/components";
import css from "./sample-screens.module.css";

// Client only: the screens are full of times and dates around today, which a prerendered page would get wrong.
const screens = [
  { id: "sales", name: "Ledgerline, a sales CRM", uses: "AppShell, SideNav, StatTile, AreaChart with annotations, DonutChart, FilterBar and Table.", Body: dynamic(() => import("./sales").then((m) => m.Sales), { ssr: false }) },
  { id: "mail", name: "Postbox, an email client", uses: "Split, List, ActionBar, Attachment and MailCompose with variables and attachments.", Body: dynamic(() => import("./mail").then((m) => m.Mail), { ssr: false }) },
  { id: "chat", name: "Huddle, a team chat", uses: "Chat with mentions, Reactions, Markdown, TaskList, AudioPlayer, Questionnaire and MemberList.", Body: dynamic(() => import("./chat").then((m) => m.TeamChat), { ssr: false }) },
  { id: "projects", name: "Trackline, project management", uses: "Tabs, Timeline with dependencies, Board, SortableList and ActivityFeed.", Body: dynamic(() => import("./projects").then((m) => m.Projects), { ssr: false }) },
  { id: "calendar", name: "Dayplan, scheduling", uses: "EventCalendar, Calendar, DatePicker, TimePicker, TokenInput and DateAvatar.", Body: dynamic(() => import("./schedule").then((m) => m.Schedule), { ssr: false }) },
  { id: "editor", name: "Paperboard, a desktop design editor", uses: "TitleBar, MenuBar, Panes, Tree, DocumentTabs, Toolbar, Inspector, CodeBlock and StatusBar.", Body: dynamic(() => import("./editor").then((m) => m.Editor), { ssr: false }) },
  { id: "account", name: "Commonroom, account settings", uses: "Field, AvatarInput, PhoneInput, PasswordInput, OneTimeCodeInput, Choice, Switch, Segmented and ConfirmDialog.", Body: dynamic(() => import("./account").then((m) => m.Account), { ssr: false }) },
  { id: "analytics", name: "Pulse, product analytics", uses: "LineChart, FunnelChart, HeatmapTable, ScatterChart, Heatmap, Gauge, BarChart and Sparkline.", Body: dynamic(() => import("./analytics").then((m) => m.Analytics), { ssr: false }) },
  { id: "media", name: "Fieldnotes, a photo editor", uses: "CompareSlider, Slider, ImageCropper, Carousel, DropZone and AttachmentList.", Body: dynamic(() => import("./library").then((m) => m.Library), { ssr: false }) },
  { id: "shop", name: "Roastery, a coffee subscription", uses: "Navbar, Steps, PlanCard, Choice, product cards with QuantityStepper, Rating, Collapsible, ConfirmDialog and Tour.", Body: dynamic(() => import("./shop").then((m) => m.Shop), { ssr: false }) },
  { id: "checkout", name: "Fernhill, a store checkout", uses: "Field, PhoneInput, Select, Choice, Segmented, Switch, NumberInput with focusable buttons, Steps and EmptyState.", Body: dynamic(() => import("./checkout").then((m) => m.Checkout), { ssr: false }) },
];

// "Ledgerline, a sales CRM" → "Sales CRM": the links say what each app is, not its made-up name.
const kindOf = (name: string) => {
  const kind = name.split(", ")[1]?.replace(/^an? /, "") ?? name;
  return kind[0].toUpperCase() + kind.slice(1);
};

export default function SampleScreens() {
  return (
    <div className={css.page}>
      <header className="stack">
        <Text size="display">Sample screens</Text>
        <Text size="lg" tone="muted" relaxed>Whole apps built from the components, to see how they work together. They are live: open the menus, switch the tabs, change the theme.</Text>
        <nav aria-label="On this page" className={css.index}>
          {screens.map((s) => <Text key={s.id} as="a" size="sm" className="link" href={`#${s.id}`}>{kindOf(s.name)}</Text>)}
        </nav>
      </header>
      {screens.map(({ id, name, uses, Body }) => (
        <section key={id} id={id} aria-labelledby={`${id}-title`} className={css.section}>
          <div className="stack stack--tight">
            <Text as="h2" size="title" id={`${id}-title`}>{kindOf(name)}</Text>
            <Text tone="muted" relaxed>{uses}</Text>
          </div>
          <div className={css.frame}><div className={css.screen}><Body /></div></div>
        </section>
      ))}
      <Toaster />
      <Confirmer />
    </div>
  );
}
