"use client";

import { useState, type CSSProperties } from "react";
import {
  AppShell, Autocomplete, Avatar, AvatarGroup, Badge, Button, Calendar, Card, Checkbox, DateAvatar, DatePicker, EventCalendar, Field, Input, List, ListItem, ListSection, Popover, RelativeTime, SideNav, Switch,
  Text, TextPair, TimePicker, TokenInput, toast, type CalendarEvent, type CalendarRange, type CalendarView,
} from "@/components";
import { EventForm } from "@/docs/demos";
import { at, people, personOptions } from "./data";

type Kind = "team" | "tastings" | "personal";
const kinds: { id: Kind; label: string; color: NonNullable<CalendarEvent["color"]> }[] = [{ id: "team", label: "Team", color: "primary" }, { id: "tastings", label: "Tastings", color: "success" }, { id: "personal", label: "Personal", color: "warning" }];
const rooms = [{ value: "lab", label: "Sensory lab", description: "8 seats", icon: "flaskConical" as const }, { value: "roastery", label: "Roastery floor", description: "Standing", icon: "flame" as const }, { value: "attic", label: "Attic", description: "4 seats", icon: "home" as const }];

/** A week around today: days from Sunday, start and end hour. */
const firstEvents = (): CalendarEvent<Kind>[] => {
  const sunday = -new Date().getDay();
  const rows: [string, number, number, number, Kind][] = [
    ["Standup", 1, 9, 9.5, "team"], ["Standup", 2, 9, 9.5, "team"], ["Standup", 3, 9, 9.5, "team"], ["Standup", 4, 9, 9.5, "team"], ["Standup", 5, 9, 9.5, "team"],
    ["Cupping: spring roast", 1, 10.5, 12, "tastings"], ["Supplier call", 1, 14, 15, "team"], ["Design review", 2, 10, 11.5, "team"], ["Interview: Hana", 2, 11, 12, "team"], ["Dentist", 2, 16, 17, "personal"],
    ["Farm visit", 3, 10, 14, "tastings"], ["Lunch with Grace", 4, 12.5, 13.5, "personal"], ["Public tasting", 4, 15, 17.5, "tastings"], ["Roadmap", 5, 10, 11.5, "team"], ["Retro", 5, 14, 15, "team"], ["Long run", 6, 9, 10.5, "personal"], ["Family brunch", 0, 11, 13, "personal"],
  ];
  return [
    { id: "fair", title: "Coffee fair", start: at(sunday + 2), end: at(sunday + 5), allDay: true, color: "success", data: "tastings" },
    ...rows.map(([title, day, from, to, kind], i): CalendarEvent<Kind> => ({ id: String(i), title, start: at(sunday + day, from), end: at(sunday + day, to), color: kinds.find((k) => k.id === kind)!.color, data: kind })),
  ];
};
const hour = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export function Schedule() {
  const [events, setEvents] = useState(firstEvents);
  const [date, setDate] = useState(() => at(0));
  const [view, setView] = useState<CalendarView>("week");
  const [shown, setShown] = useState<Kind[]>(["team", "tastings", "personal"]);
  const [draft, setDraft] = useState<CalendarEvent<Kind> | null>(null);
  const [day, setDay] = useState(() => at(1));
  const [time, setTime] = useState<string | null>("10:30");
  const [title, setTitle] = useState("Tasting with Arbor Health");
  const [now] = useState(() => new Date());

  const upcoming = events.filter((e) => e.start > now && !e.allDay).sort((a, b) => +a.start - +b.start).slice(0, 3);
  const save = (e: CalendarEvent<Kind>) => setEvents((all) => [...all.filter((x) => x.id !== e.id), e]);
  const create = (range: CalendarRange) => {
    const e: CalendarEvent<Kind> = { id: crypto.randomUUID(), title: "New event", color: "primary", data: "team", ...range };
    save(e);
    setDraft(e);
  };
  const book = () => {
    const [h, m] = time!.split(":").map(Number);
    const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    save({ id: crypto.randomUUID(), title, start, end: new Date(+start + 45 * 60000), color: "success", data: "tastings" });
    setDate(day);
    toast({ title: "Booked", description: `${title}, ${hour(start)}`, color: "success" });
  };

  return (
    <AppShell
      landmarks={false}
      nav={
        <SideNav aria-label="Dayplan" defaultWidth={276} header={<Text as="p" size="title">Dayplan</Text>} footer={<Button variant="ghost" block leading={<Avatar name={people[0]} size="sm" presence="busy" />}>{people[0]}</Button>}>
          <div className="stack">
            <Calendar value={date} onChange={setDate} />
            <List>
              <ListSection title="Calendars">
                <div className="stack stack--tight" style={{ paddingBlock: "var(--space-1)" }}>
                  {kinds.map((k) => <Checkbox key={k.id} label={<span className="row">{k.label}<Badge variant="flat" color={k.color}>{events.filter((e) => e.data === k.id).length}</Badge></span>} checked={shown.includes(k.id)} onChange={(e) => setShown((s) => (e.target.checked ? [...s, k.id] : s.filter((x) => x !== k.id)))} />)}
                </div>
              </ListSection>
            </List>
            <List size="md" bleed>
              <ListSection title="Coming up">
                {upcoming.map((e) => <ListItem key={e.id} leading={<DateAvatar date={e.start} />} label={e.title} description={hour(e.start)} onClick={() => setDate(e.start)} />)}
              </ListSection>
            </List>
          </div>
        </SideNav>
      }
      header={
        <>
          <Input size="sm" icon="search" placeholder="Search events" aria-label="Search events" containerStyle={{ maxWidth: 260 }} />
          <span className="grow" />
          {upcoming[0] && <Text size="sm" tone="muted">{upcoming[0].title} starts <RelativeTime date={upcoming[0].start} /></Text>}
          <AvatarGroup size="sm" max={3}>{people.map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>
          <Popover
            size="sm" variant="fill" color="primary" icon="plus" label="Book a tasting" align="end" width={340}
            content={(close) => (
              <form className="stack" onSubmit={(e) => { e.preventDefault(); close(); book(); }}>
                <TextPair title="Book a tasting" description="45 minutes, in your time zone." />
                <Field label="Title"><Input required value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
                <Field label="Day"><DatePicker block value={day} onChange={setDay} min={at(0)} /></Field>
                <Field label="Time"><TimePicker block value={time} onChange={setTime} step={15} /></Field>
                <Field label="Room"><Autocomplete options={rooms} defaultValue={rooms[0]} openOnFocus /></Field>
                <Field label="Guests"><TokenInput options={personOptions} defaultValue={[personOptions[1]]} openOnFocus placeholder="Add a guest…" /></Field>
                <Switch label="Add a video link" defaultChecked />
                <Button type="submit" block variant="fill" color="primary" disabled={!time}>Book</Button>
              </form>
            )}
          />
        </>
      }
    >
      <Card style={{ minHeight: "100%", "--event-calendar-hour-height": "calc(var(--control-height) * 1.62)" } as CSSProperties}>
        <EventCalendar
          events={events.filter((e) => shown.includes(e.data!)).map((e) => (e.id === draft?.id ? draft : e))}
          view={view}
          onViewChange={setView}
          date={date}
          onDateChange={setDate}
          hours={{ start: 8, end: 20 }}
          weekends="shade"
          onRangeSelect={create}
          openEventId={draft?.id ?? null}
          onOpenEventChange={(id) => setDraft(events.find((e) => e.id === id) ?? null)}
          renderEventPopover={(_, close) => draft && <EventForm draft={draft} onChange={setDraft} onSave={() => { save(draft); close(); }} onDelete={() => { setEvents((all) => all.filter((e) => e.id !== draft.id)); close(); }} />}
        />
      </Card>
    </AppShell>
  );
}
