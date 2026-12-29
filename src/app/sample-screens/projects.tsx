"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ActivityFeed, AppShell, Avatar, AvatarGroup, Badge, Board, BoardColumn, BoardItem, Breadcrumbs, Button, Card, Checkbox, CircularProgress, CopyButton, DataList, DataListItem,
  DatePicker, Drawer, Dropdown, EmptyState, List, ListItem, Progress, Select, SideNav, SortableList, TabPanel, Tabs, Text, Timeline, ToggleButton, Tree, toast, type TimelineItem,
} from "@/components";
import { demoActivity, timelineGroups, timelineItems } from "@/docs/demos";
import { at, people } from "./data";
import css from "./sample-screens.module.css";

type Issue = { id: string; label: string; person: string; tag: "Bug" | "Feature" | "Chore"; note?: string; done?: number; of?: number };
const columnsStart: Record<string, Issue[]> = {
  todo: [
    { id: "TRK-231", label: "Empty state for exports", person: people[0], tag: "Feature" },
    { id: "TRK-228", label: "Rename webhooks in the API", person: people[2], tag: "Chore" },
    { id: "TRK-226", label: "Pricing table focus order", person: people[3], tag: "Bug" },
  ],
  progress: [
    { id: "TRK-219", label: "Retry failed webhooks", person: people[1], tag: "Feature", done: 3, of: 5 },
    { id: "TRK-214", label: "Totals are off by a cent", person: people[0], tag: "Bug", note: "Seen by four customers this week.", done: 1, of: 3 },
  ],
  review: [
    { id: "TRK-209", label: "Onboarding step two", person: people[4], tag: "Feature", done: 4, of: 4 },
    { id: "TRK-207", label: "Rate limit headers", person: people[1], tag: "Chore", done: 2, of: 2 },
  ],
  done: [],
};
const columnInfo = [{ id: "todo", title: "To do", icon: "circleDashed" }, { id: "progress", title: "In progress", icon: "loader" }, { id: "review", title: "In review", icon: "eye" }, { id: "done", title: "Done", icon: "checkCircle" }] as const;
const tabs = [{ value: "overview", label: "Overview", icon: "layoutDashboard" as const }, { value: "board", label: "Board", icon: "squareKanban" as const }, { value: "timeline", label: "Timeline", icon: "chartGantt" as const }, { value: "activity", label: "Activity", icon: "history" as const, trailing: <Badge>5</Badge> }];

/**
 * ponytail: Timeline measures a day's width on screen but uses it as layout px, so in a scaled frame its arrows drift and it
 * opens on the wrong day. This gives it the unscaled width; remove it once Timeline measures with offsetWidth.
 */
function UnscaledTimeline({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const columns = root.current?.querySelector<HTMLElement>(".timeline__columns");
    if (columns) columns.getBoundingClientRect = () => new DOMRect(0, 0, columns.offsetWidth, columns.offsetHeight);
  }, []);
  return <div ref={root}>{children}</div>;
}

export function Projects() {
  const [tab, setTab] = useState("overview");
  const [columns, setColumns] = useState(columnsStart);
  const [items, setItems] = useState<TimelineItem[]>(timelineItems);
  const [openId, setOpenId] = useState<string | null>(null);
  const [starred, setStarred] = useState(true);
  const [subtasks, setSubtasks] = useState([{ id: "1", label: "Reproduce on Safari", done: true }, { id: "2", label: "Round after summing", done: false }, { id: "3", label: "Add a test", done: false }]);
  const issue = Object.values(columns).flat().find((i) => i.id === openId);
  const status = Object.keys(columns).find((k) => columns[k].some((i) => i.id === openId)) ?? "todo";

  const move = (id: string, from: string, to: string) => setColumns((all) => {
    const found = all[from].find((i) => i.id === id);
    return found && from !== to ? { ...all, [from]: all[from].filter((i) => i.id !== id), [to]: [...all[to], found] } : all;
  });
  const timeline = (rows: TimelineItem[]) => <UnscaledTimeline><Timeline title="Spring release" description="Drag a bar to move it. What depends on it moves too." rowHeader="Task" items={rows} groups={timelineGroups.filter((g) => rows.some((r) => r.group === g.id))} onChange={(_, changed) => setItems((all) => all.map((i) => changed.find((c) => c.id === i.id) ?? i))} onItemClick={(i) => toast(i.label)} /></UnscaledTimeline>;
  const board = (
    <Board onMove={move} draggable>
      {columnInfo.map((c) => (
        <BoardColumn key={c.id} id={c.id} title={c.title} icon={c.icon} count={columns[c.id].length} collapsible actions={<Dropdown size="sm" variant="ghost" icon="more" hideChevron align="right" triggerLabel={`${c.title} actions`}><ListItem icon="plus" label="Add an issue" onClick={() => toast("New issue")} /><ListItem icon="arrowDownUp" label="Sort by priority" /></Dropdown>}>
          {columns[c.id].length
            ? <List>{columns[c.id].map((i) => <BoardItem key={i.id} id={i.id} leading={<Avatar name={i.person} size="sm" />} label={i.label} description={`${i.id} · ${i.tag}`} note={i.note} accent={!!i.note} trailing={i.of ? <CircularProgress size="xs" value={i.done} max={i.of} color="success" label="Subtasks done" /> : undefined} selected={openId === i.id} onClick={() => setOpenId(i.id)} />)}</List>
            : <EmptyState size="sm" icon="checkCheck" title="Nothing done yet" description="Drag an issue here." />}
        </BoardColumn>
      ))}
    </Board>
  );

  return (
    <AppShell
      landmarks={false}
      inset
      nav={
        <SideNav aria-label="Trackline" collapsible defaultWidth={220} header={<Text as="p" size="lg" weight="bold">Trackline</Text>} footer={<Button variant="ghost" block icon="userPlus" onClick={() => toast("Invite link copied")}>Invite people</Button>}>
          <div className="stack">
            <List>
              <ListItem icon="inbox" label="Inbox" trailing={<Badge>3</Badge>} />
              <ListItem icon="circleUserRound" label="My issues" />
              <ListItem icon="layers" label="Views" />
            </List>
            <Tree
              aria-label="Projects"
              defaultExpanded={["web", "platform"]}
              defaultSelected="release"
              items={[
                { id: "web", label: "Web", icon: "folder", children: [{ id: "release", label: "Spring release", icon: "rocket" }, { id: "docs", label: "Docs", icon: "book" }] },
                { id: "platform", label: "Platform", icon: "folder", children: [{ id: "api", label: "API v3", icon: "webhook" }, { id: "limits", label: "Rate limits", icon: "gauge" }] },
                { id: "ideas", label: "Ideas", icon: "lightbulb" },
              ]}
            />
          </div>
        </SideNav>
      }
      header={
        <>
          <Breadcrumbs items={[{ label: "Web", onClick: () => {} }, { label: "Spring release" }]} />
          <ToggleButton size="sm" variant="ghost" icon="star" aria-label="Star" pressed={starred} onPressedChange={setStarred} />
          <span className="grow" />
          <AvatarGroup size="sm" max={4}>{people.map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>
          <CopyButton size="sm" value="https://example.com/trackline/spring" iconPosition="leading">Share</CopyButton>
          <Button size="sm" variant="fill" color="primary" icon="plus" onClick={() => toast("New issue")}>New issue</Button>
        </>
      }
    >
      <div className={css.column} style={{ gap: "var(--layout-gap)" }}>
        <Tabs id="trackline" aria-label="Project views" value={tab} onChange={setTab} items={tabs} trailing={<div className="row" style={{ width: 200, flexWrap: "nowrap" }}><Progress value={62} color="success" showValue label="Release progress" /></div>} />
        <TabPanel tabsId="trackline" value={tab} className={css.fill} style={{ display: "flex", flexDirection: "column", gap: "var(--layout-gap)" }}>
          {tab === "overview" && <>{timeline(items.filter((i) => i.group !== "launch"))}<div className={css.fill} style={{ "--board-column-min-width": "220px" } as CSSProperties}>{board}</div></>}
          {tab === "board" && <div className={css.fill} style={{ "--board-column-min-width": "220px" } as CSSProperties}>{board}</div>}
          {tab === "timeline" && timeline(items)}
          {tab === "activity" && <Card><ActivityFeed events={demoActivity} /></Card>}
        </TabPanel>
      </div>
      <Drawer open={!!issue} onClose={() => setOpenId(null)} title={issue?.label} description={issue?.id}>
        {issue && (
          <div className="stack">
            <DataList even>
              <DataListItem icon="circleDashed" label="Status"><Select size="sm" aria-label="Status" value={status} onChange={(e) => move(issue.id, status, e.target.value)} options={columnInfo.map((c) => ({ value: c.id, label: c.title }))} /></DataListItem>
              <DataListItem icon="user" label="Assignee"><span className="row"><Avatar name={issue.person} size="xs" />{issue.person}</span></DataListItem>
              <DataListItem icon="calendar" label="Due"><DatePicker size="sm" aria-label="Due date" defaultValue={at(4)} /></DataListItem>
            </DataList>
            <Text size="sm" weight="medium">Subtasks</Text>
            <SortableList aria-label="Subtasks" items={subtasks} getId={(s) => s.id} getLabel={(s) => s.label} onReorder={setSubtasks} handle renderItem={(s, { handleProps }) => <div className="row"><Button {...handleProps} /><Checkbox label={s.label} checked={s.done} onChange={(e) => setSubtasks((all) => all.map((x) => (x.id === s.id ? { ...x, done: e.target.checked } : x)))} /></div>} />
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
