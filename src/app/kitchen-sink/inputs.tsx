"use client";

import { useEffect, useRef, useState } from "react";
import {
  AttachmentList, Autocomplete, Avatar, Badge, Button, Card, Checkbox, Choice, ColorPicker, DatePicker, DateRangePicker, dateRangePresets, DropZone, Field, Input, Kbd, ListDivider, ListItem,
  NumberInput, OneTimeCodeInput, PasswordInput, PhoneInput, Radio, Rating, RelativeTime, Segmented, Select, Slider, Switch, Text, TextPair, Textarea,
  TimePicker, Token, TokenInput, todayIn, toHsl, type AttachmentData, type HSLA, type Option, type PartialDateRange, type TokenItem,
} from "@/components";
import { toAttachments } from "@/docs/demos";
import { Example, Grid, States, type Examples } from "./lib";

const seconds = (n: number) => new Promise((done) => setTimeout(done, n * 1000));
const people = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Margaret Hamilton", "Radia Perlman"].map((name): Option => ({ value: name, label: name, description: `${name.split(" ")[0].toLowerCase()}@example.com`, icon: "user" }));
const countries: Option[] = ["Argentina", "Australia", "Brazil", "Canada", "Denmark", "France", "Germany", "Iceland", "Japan", "Mexico", "Norway", "Portugal", "Spain", "Sweden"].map((c) => ({ value: c.toLowerCase(), label: c }));
const countryNames = countries.map(({ value, label }) => ({ value, label }));
const languages: Option[] = [
  { value: "ts", label: "TypeScript", icon: "copy", description: "Typed JavaScript" },
  { value: "rs", label: "Rust", icon: "settings", description: "Systems language" },
  { value: "py", label: "Python", icon: "user", description: "General purpose" },
  { value: "go", label: "Go", description: "Simple and fast" },
  { value: "cob", label: "COBOL", description: "Legacy", disabled: true },
];
const fieldOptions: Option[] = ["Name", "Email", "Phone", "Company", "Role", "Country"].map((f) => ({ value: f.toLowerCase(), label: f }));
/** Simulated API: resolves after a delay with people whose name matches. */
const searchPeople = async (q: string) => {
  await seconds(0.5);
  return people.filter((p) => p.label.toLowerCase().includes(q.toLowerCase()));
};

function InputExamples() {
  return (
    <>
      <Grid>
        <Field label="Email" hint="We will never share it.">
          <Input placeholder="you@example.com" type="email" />
        </Field>
        <Field label="Search">
          <Input icon="search" placeholder="Search…" />
        </Field>
        <Field label="Token" error hint="Invalid token.">
          <Input mono defaultValue="sk_live_…" />
        </Field>
        <Field label="Site" hint="Prepend and append text sit inside the field.">
          <Input prepend="https://" append=".com" placeholder="yoursite" />
        </Field>
        <Field label="Amount">
          <Input prepend="$" append="USD" mono placeholder="0.00" />
        </Field>
      </Grid>
      <Grid>
        <Example title="Sizes"><div className="stack stack--tight">{(["xs", "sm", "md", "lg"] as const).map((size) => <Input key={size} size={size} icon="search" placeholder={`Search, ${size}`} aria-label={`Search, ${size}`} />)}</div></Example>
        <Example title="Trailing content">
          <div className="stack stack--tight">
            <Input icon="search" placeholder="Search…" trailing={<Kbd keys={["⌘", "K"]} />} />
            <Input prepend="@" placeholder="username" trailing={<Badge color="success" icon="check">Available</Badge>} />
            <Input leading={<Badge color="primary">from:ada</Badge>} defaultValue="invoice" aria-label="Search mail" trailing={<Button size="xs" variant="ghost" icon="x" aria-label="Clear" />} />
          </div>
        </Example>
        <Example title="Fixed widths, icons and addons included"><div className="stack stack--tight"><Input style={{ width: 120 }} placeholder="1200-195" aria-label="Postcode" /><Input style={{ width: 120 }} icon="search" placeholder="Search" aria-label="Search, 120px" /><Input style={{ width: "100%", maxWidth: 200 }} prepend="$" append="USD" placeholder="0.00" aria-label="Price" /></div></Example>
        <Example title="Disabled and read only">
          <div className="stack stack--tight">
            <Input disabled defaultValue="ada@example.com" aria-label="Email" />
            <Input readOnly mono defaultValue="wks_8f2k19" aria-label="Workspace ID" />
          </div>
        </Example>
      </Grid>
    </>
  );
}

function TextareaExamples() {
  return (
    <Grid>
      <Example title="With a hint"><Field label="Bio" hint="Shown on your public profile."><Textarea defaultValue="I run the sensory lab and write most of the brewing guides." /></Field></Example>
      <Example title="Error"><Field label="Reason for refund" error hint="Tell us a little more, at least 20 characters."><Textarea defaultValue="Broken" /></Field></Example>
      <Example title="Mono"><Field label="Environment variables"><Textarea mono minHeight="7em" defaultValue={"DATABASE_URL=postgres://localhost\nLOG_LEVEL=info"} /></Field></Example>
      <Example title="Small and large"><div className="stack stack--tight"><Textarea size="sm" minHeight="3em" placeholder="Add a comment…" aria-label="Comment" /><Textarea size="lg" minHeight="3em" placeholder="What is on your mind?" aria-label="Post" /></div></Example>
      <Example title="Disabled"><Textarea disabled defaultValue="Comments are closed." aria-label="Comment" /></Example>
    </Grid>
  );
}

function SliderExamples() {
  const [volume, setVolume] = useState(40);
  const [sliderSize, setSliderSize] = useState<"md" | "sm">("md");
  const [price, setPrice] = useState<[number, number]>([200, 650]);
  const [hue, setHue] = useState(200);
  return (
    <div className="stack">
      <Segmented
        size="sm"
        value={sliderSize}
        onChange={(v) => setSliderSize(v as "md" | "sm")}
        items={[{ value: "md", label: "Default" }, { value: "sm", label: "Small" }]}
      />
      <Field label="Basic" hint={`Value: ${volume}`}>
        <Slider size={sliderSize} value={volume} onChange={setVolume} aria-label="Volume" />
      </Field>
      <Field label="Ticks with labels" hint="Step 10, a tick at every step.">
        <Slider size={sliderSize} defaultValue={30} step={10} ticks tickLabels aria-label="Ticks" />
      </Field>
      <Field label="Detents" hint="Step 1, but snaps to 0, 25, 50, 75 and 100 when close.">
        <Slider size={sliderSize} defaultValue={40} detents={[0, 25, 50, 75, 100]} ticks={[0, 25, 50, 75, 100]} tooltip aria-label="Detents" />
      </Field>
      <Field label="Tooltip" hint="Shows the value while dragging or hovering. Second one always.">
        <div className="stack stack--tight">
          <Slider size={sliderSize} defaultValue={65} tooltip formatValue={(v) => `${v}%`} aria-label="Tooltip" />
          <Slider size={sliderSize} defaultValue={65} tooltip="always" formatValue={(v) => `${v}%`} aria-label="Tooltip always" />
        </div>
      </Field>
      <Field label="Steps with dots" hint="Uniform dots at every step of 10, then custom steps: only 0, 2, 4, 8, 16, 32 and 64 can be selected in a 0 to 100 range.">
        <div className="stack stack--tight">
          <Slider size={sliderSize} defaultValue={50} step={10} dots aria-label="Uniform dots" />
          <Slider size={sliderSize} defaultValue={3} min={1} max={5} dots ticks tickLabels formatValue={(v) => ["", "XS", "S", "M", "L", "XL"][v]} aria-label="Sizes" />
          <Slider size={sliderSize} defaultValue={8} steps={[0, 2, 4, 8, 16, 32, 64]} dots ticks tickLabels tooltip aria-label="Custom steps" />
        </div>
      </Field>
      <Field label="Range" hint={`$${price[0]} to $${price[1]}`}>
        <Slider size={sliderSize} value={price} onChange={setPrice} min={0} max={1000} step={10} tooltip formatValue={(v) => `$${v}`} aria-label="Price" />
      </Field>
      <Field label="Custom fill and background" hint="A gradient fill, then a hue spectrum track with no fill.">
        <div className="stack stack--tight">
          <Slider size={sliderSize} defaultValue={70} fill="linear-gradient(90deg, hsl(150 71% 36%), hsl(38 95% 44%), hsl(0 69% 52%))" aria-label="Gradient fill" />
          <Slider size={sliderSize} value={hue} onChange={setHue} max={360} fill="none" background="linear-gradient(90deg, hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%))" tooltip formatValue={(v) => `${v}°`} aria-label="Hue" />
        </div>
      </Field>
      <div className="row">
        <Badge color="primary">Hue {hue}°</Badge>
        <span style={{ width: 24, height: 24, borderRadius: "var(--radius-full)", background: `hsl(${hue} 80% 50%)` }} />
      </div>
      <Field label="Disabled">
        <Slider size={sliderSize} defaultValue={60} disabled aria-label="Disabled" />
      </Field>
    </div>
  );
}

function ColorPickerExamples() {
  const [brand, setBrand] = useState<HSLA>({ h: 226, s: 100, l: 59, a: 100 });
  const [overlay, setOverlay] = useState<HSLA>({ h: 0, s: 0, l: 0, a: 40 });
  return (
    <div className="stack">
      <div className="row">
        <ColorPicker value={brand} onChange={setBrand} noAlpha />
        <ColorPicker value={overlay} onChange={setOverlay} label="Overlay" />
        <ColorPicker defaultValue={{ h: 150, s: 71, l: 36, a: 100 }} size="sm" align="right" />
        <ColorPicker defaultValue={{ h: 38, s: 95, l: 44, a: 100 }} disabled label="Disabled" />
      </div>
      <div className="row">
        <span style={{ width: 120, height: 48, borderRadius: "var(--radius)", background: toHsl(brand) }} />
        <span style={{ width: 120, height: 48, borderRadius: "var(--radius)", background: `linear-gradient(${toHsl(overlay)}, ${toHsl(overlay)}), ${toHsl(brand)}` }} />
        <Text size="sm" tone="muted">Brand color and the overlay laid over it. Both update live as you drag or type.</Text>
      </div>
      <div className="row">
        {(["xs", "sm", "md", "lg"] as const).map((size) => <ColorPicker key={size} size={size} defaultValue={{ h: 200, s: 80, l: 45, a: 100 }} label={`Size ${size}`} />)}
      </div>
    </div>
  );
}

function AutocompleteExamples() {
  const [country, setCountry] = useState<Option | null>(null);
  const [person, setPerson] = useState<Option | null>(null);
  const [language, setLanguage] = useState<Option | null>(null);
  const [supplier, setSupplier] = useState<Option | null>(null);
  const [submitted, setSubmitted] = useState("");
  return (
    <Grid>
      <Field label="Country" hint={country ? `Selected: ${country.label}` : "Fixed list, opens on focus and filters as you type."}>
        <Autocomplete options={countries} openOnFocus placeholder="Pick a country" value={country} onChange={setCountry} />
      </Field>
      <Field label="Person" hint="Async: nothing until you type, then loads with a delay.">
        <Autocomplete loadOptions={searchPeople} icon="search" placeholder="Search people…" value={person} onChange={setPerson} />
      </Field>
      <Field label="Language" hint="Options with icons and descriptions, plus a create row for unknown values.">
        <Autocomplete
          options={languages}
          openOnFocus
          allowCreate
          placeholder="Type a language"
          value={language}
          onChange={setLanguage}
          onCreate={(q) => setLanguage({ value: q.toLowerCase(), label: q })}
        />
      </Field>
      <form className="stack stack--tight" onSubmit={(e) => { e.preventDefault(); setSubmitted(String(new FormData(e.currentTarget).get("supplier"))); }}>
        <Field label="Supplier" hint={submitted ? `Submitted: ${submitted}` : supplier ? `Accepted: ${supplier.value}` : "Free text: suggestions, but any name works. Enter submits."}>
          <Autocomplete freeText name="supplier" options={countries} openOnFocus placeholder="Any supplier" value={supplier} onChange={setSupplier} />
        </Field>
      </form>
      <Field label="Person, free text" hint="Async suggestions. Any text is accepted, with or without a match."><Autocomplete freeText loadOptions={searchPeople} icon="search" placeholder="Any name" /></Field>
      <Field label="Time zone" error hint="Pick a time zone from the list."><Autocomplete options={["Europe/Lisbon", "Europe/Berlin", "America/New_York", "Asia/Tokyo"].map((v) => ({ value: v, label: v }))} openOnFocus icon="globe" placeholder="Search time zones" /></Field>
    </Grid>
  );
}

function TokenInputExamples() {
  const [fields, setFields] = useState<TokenItem[]>([
    { value: "name", label: "Name", meta: { required: true } },
    { value: "email", label: "Email" },
  ]);
  return (
    <Grid min={320}>
      <Field label="Tags" hint="Multi-select from a fixed list. Badge tokens, Backspace removes the last one.">
        <TokenInput options={countries} openOnFocus placeholder="Add a country…" defaultValue={[countries[2], countries[8]]} />
      </Field>
      <Field label="Form fields" hint="Outline tokens with a menu (make required), create new ones, drag to reorder.">
        <TokenInput
          options={fieldOptions}
          openOnFocus
          allowCreate
          sortable
          tokenVariant="outline"
          placeholder="Add a field…"
          value={fields}
          onChange={setFields}
          tokenMenu={(item, { update, remove }) => (
            <>
              <ListItem label={item.meta?.required ? "Make optional" : "Make required"} onClick={() => update({ required: !item.meta?.required })} />
              <ListDivider />
              <ListItem label="Remove" danger onClick={remove} />
            </>
          )}
        />
      </Field>
      <Field label="Reviewers" hint="Async source with a custom token renderer: avatars instead of chips.">
        <TokenInput
          loadOptions={searchPeople}
          icon="search"
          placeholder="Search people…"
          renderToken={(item, { remove }) => (
            <Token variant="default" size="sm" icon="user" label={item.label} onRemove={remove} />
          )}
        />
      </Field>
      <Field label="Labels" hint="Default tokens."><TokenInput tokenVariant="default" options={["Bug", "Design", "Docs", "Performance"].map((l) => ({ value: l, label: l }))} openOnFocus allowCreate placeholder="Add a label…" defaultValue={[{ value: "Bug", label: "Bug" }, { value: "Docs", label: "Docs" }]} /></Field>
    </Grid>
  );
}

// Simulated upload: numeric progress climbs every 250ms and clears at 100.
const tickUploads = (xs: AttachmentData[]) => xs.map((a) => (typeof a.uploading !== "number" || a.error ? a : a.uploading >= 100 ? { ...a, uploading: undefined } : { ...a, uploading: Math.min(100, a.uploading + 6 + Math.random() * 14) }));

function DropZoneExamples() {
  const [dropped, setDropped] = useState<AttachmentData[]>([]);
  // About 1 in 4 dropped files fails at 60% to show the error state; retrying succeeds.
  const willFail = useRef(new Set<string>());
  const droppedUploading = dropped.some((a) => typeof a.uploading === "number" && !a.error);
  useEffect(() => {
    if (!droppedUploading) return;
    const t = setInterval(() => setDropped((d) => tickUploads(d).map((a) => {
      if (typeof a.uploading !== "number" || a.uploading < 60 || !willFail.current.delete(a.id)) return a;
      return { ...a, error: "Upload failed" };
    })), 250);
    return () => clearInterval(t);
  }, [droppedUploading]);
  const addDropped = (files: File[]) => {
    const added = toAttachments(files).map((a) => ({ ...a, uploading: 0 }));
    added.forEach((a) => Math.random() < 0.25 && willFail.current.add(a.id));
    setDropped((d) => [...d, ...added]);
  };
  return (
    <Grid min={340}>
      <Example title="Drop area" note="about 1 in 4 uploads fails, so you can retry">
        <div className="stack">
          <DropZone onFiles={addDropped} />
          {dropped.length > 0 && (
            <AttachmentList
              attachments={dropped}
              onRemove={(id) => setDropped((d) => d.filter((x) => x.id !== id))}
              onReorder={(ids) => setDropped((d) => ids.map((id) => d.find((x) => x.id === id)!))}
              onRetry={(id) => setDropped((d) => d.map((x) => (x.id === id ? { ...x, error: undefined, uploading: 0 } : x)))}
            />
          )}
        </div>
      </Example>
      <Example title="Any element as the target" note="images only">
        <DropZone accept="image/*" onFiles={addDropped}>
          {({ open }) => (
            <Card title="Cover image" description="Drop an image onto this card, or use the button." trailing={<Button size="sm" icon="image" onClick={open}>Choose</Button>} />
          )}
        </DropZone>
      </Example>
      <Example title="Custom text"><DropZone accept=".csv,.xlsx" title="Drop your contacts" description="CSV or Excel, up to 5 MB" onFiles={addDropped} /></Example>
      <Example title="Disabled"><DropZone disabled title="Uploads are paused" description="Your storage is full" onFiles={() => {}} /></Example>
    </Grid>
  );
}

function OneTimeCodeExamples() {
  const [state, setState] = useState<"idle" | "checking" | "wrong" | "right">("idle");
  const check = async (code: string) => {
    setState("checking");
    await seconds(0.8);
    setState(code === "123456" ? "right" : "wrong");
  };
  return (
    <>
      <Grid>
        <Example title="Live" note="123456 is the right code">
          <Field label="We sent a code to +1 415 555 0132" error={state === "wrong"} hint={{ idle: "It expires in 10 minutes.", checking: "Checking…", wrong: "That code is not right. Try again.", right: "Verified." }[state]}>
            <OneTimeCodeInput error={state === "wrong"} disabled={state === "checking" || state === "right"} onChange={() => setState("idle")} onComplete={check} />
          </Field>
        </Example>
        <Example title="Four digits, small"><Field label="PIN"><OneTimeCodeInput length={4} size="sm" separator={false} defaultValue="48" /></Field></Example>
        <Example title="Disabled"><Field label="Verification code"><OneTimeCodeInput disabled defaultValue="902114" /></Field></Example>
      </Grid>
      <States slug="one-time-code-input" skip={["Digits"]} />
    </>
  );
}

function PhoneExamples() {
  return (
    <>
      <States slug="phone-input" more={{ Brazil: { defaultCountry: "BR", value: "+5511912345678" }, Disabled: { disabled: true, value: "+4930123456" } }} />
      <Grid>
        <Example title="Sizes"><div className="stack stack--tight">{(["xs", "sm", "md", "lg"] as const).map((size) => <PhoneInput key={size} size={size} aria-label={`Phone, ${size}`} />)}</div></Example>
      </Grid>
    </>
  );
}

const starting = new Date(2026, 9, 29);

const notMondays = (d: Date) => d.getDay() === 1 && "The kitchen is closed on Mondays";
/** A native form: the browser stops it while a date is missing or rejected. */
function MenuDateForm() {
  const [opens, setOpens] = useState<Date | null>(null);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState("");
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))); }}>
      <Field label="Menu opens" error={!!error} hint={error ?? "From today, not on Mondays."}>
        <DatePicker editable time required name="opensAt" min={todayIn("Europe/Lisbon")} today={todayIn("Europe/Lisbon")} isDateDisabled={notMondays} value={opens} onChange={(d, { message }) => { setOpens(d); setError(message); }} />
      </Field>
      <Field label="Printed on" hint="Not editable, but submitted too."><DatePicker name="printed" /></Field>
      <div className="row"><Button type="submit" variant="fill" color="primary">Save</Button><Text size="sm" tone="muted">{sent}</Text></div>
    </form>
  );
}

/** The picker's own messages while filling it in, and the form's about a missing end on submit. */
function MenuDatesForm() {
  const [dates, setDates] = useState<PartialDateRange | null>(null);
  const [errors, setErrors] = useState<{ start?: string; end?: string }>({});
  const [sent, setSent] = useState("");
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (!dates?.end) return setErrors({ ...errors, end: "Say when the menu ends" });
        setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))));
      }}
    >
      <Field label="Menu dates" hint="Not on Mondays.">
        <DateRangePicker editable startName="from" endName="to" presets={dateRangePresets} isDateDisabled={notMondays} value={dates} errors={errors} onChange={(r, { start, end }) => { setDates(r); setErrors({ start: start.message, end: end.message }); }} />
      </Field>
      <div className="row"><Button type="submit" variant="fill" color="primary">Save</Button><Text size="sm" tone="muted">{sent}</Text></div>
    </form>
  );
}

export const inputs: Examples = {
  input: InputExamples,
  textarea: TextareaExamples,
  select: () => (
    <div className="stack">
      <Field label="Native select" hint="The platform select, styled as an input. Where the browser supports customizable selects, the menu is styled too and options can show icons and descriptions.">
        <div className="row">
          <Select placeholder="Pick a country" defaultValue="" options={countryNames} />
          <Select icon="user" defaultValue="editor" options={[{ value: "viewer", label: "Viewer", icon: "eye", description: "Can read" }, { value: "editor", label: "Editor", icon: "edit", description: "Can read and write" }, { value: "admin", label: "Admin", icon: "settings", description: "Full access" }]} />
          <Select size="sm" defaultValue="v60" options={[{ value: "v60", label: "V60" }, { value: "kalita", label: "Kalita Wave" }, { value: "chemex", label: "Chemex" }]} />
          <Select size="lg" defaultValue="" placeholder="Large" options={countryNames} />
          <Select look="button" defaultValue="fast" options={[{ value: "fast", label: "Model: Fast" }, { value: "balanced", label: "Model: Balanced" }, { value: "thorough", label: "Model: Thorough" }]} />
          <Select disabled defaultValue="x" options={[{ value: "x", label: "Disabled" }]} />
        </div>
      </Field>
      <States slug="select" more={{ "Extra small": { size: "xs", descriptions: false }, "Icon and placeholder": { icon: "user", placeholder: "Choose a role" } }} />
      <Grid><Field label="Country" error hint="Pick where you pay taxes."><Select placeholder="Pick a country" defaultValue="" options={countryNames} /></Field></Grid>
    </div>
  ),
  checkbox: () => (
    <Grid>
      <Example title="States">
        <div className="stack stack--tight">
          <Checkbox label="Email notifications" description="Get a digest of activity every morning." defaultChecked />
          <Checkbox label="Marketing emails" />
          <Checkbox label="Partially selected" indeterminate />
          <Checkbox label="Disabled" disabled />
          <div className="row">
            <Checkbox size="sm" aria-label="Bare small" />
            <Checkbox aria-label="Bare" defaultChecked />
            <Checkbox size="lg" aria-label="Bare large" defaultChecked />
          </div>
        </div>
      </Example>
      <Example title="Disabled and checked"><div className="stack stack--tight"><Checkbox label="Required by your plan" defaultChecked disabled /><Checkbox size="sm" label="Small, with a label" defaultChecked /></div></Example>
      <Example title="Checklist, struck when checked"><Card title="Closing the shop" titleSize="md"><div className="stack stack--tight"><Checkbox size="lg" strikeWhenChecked defaultChecked label="Wipe down the grinder" description="Hopper too." /><Checkbox size="lg" strikeWhenChecked label="Restock cups and lids" description="Both sizes, and enough lids for the morning rush before the delivery arrives." /><Checkbox size="lg" strikeWhenChecked defaultChecked indeterminate label="Count the till" /><Checkbox strikeWhenChecked defaultChecked label="Lock the back door" /><Checkbox size="sm" strikeWhenChecked defaultChecked label="Lights off" /></div></Card></Example>
      <Example title="Permissions"><Card title="API key" titleSize="md" description="What this key may do."><div className="stack stack--tight"><Checkbox label="Read" description="Fetch any record." defaultChecked /><Checkbox label="Write" description="Create and edit records." /><Checkbox label="Delete" description="Admins only." disabled /></div></Card></Example>
    </Grid>
  ),
  radio: () => (
    <Grid>
      <Example title="States">
        <div className="stack stack--tight">
          <Radio name="plan" label="Free" description="For trying things out." defaultChecked />
          <Radio name="plan" label="Pro" description="For teams that ship." />
          <Radio name="plan" label="Enterprise" disabled />
          <div className="row">
            <Radio name="bare" size="sm" aria-label="Bare small" />
            <Radio name="bare" aria-label="Bare" defaultChecked />
          </div>
        </div>
      </Example>
      <Example title="Small"><div className="stack stack--tight"><Radio size="sm" name="ks-density" label="Compact" /><Radio size="sm" name="ks-density" label="Comfortable" defaultChecked /><Radio size="sm" name="ks-density" label="Spacious" /></div></Example>
      <Example title="In a card"><Card title="Who can join" titleSize="md"><div className="stack stack--tight"><Radio name="ks-join" label="Only people invited" description="Admins send the invites." defaultChecked /><Radio name="ks-join" label="Anyone at acme.com" description="They join as members." /></div></Card></Example>
    </Grid>
  ),
  switch: () => (
    <Grid>
      <Example title="States">
        <div className="stack stack--tight">
          <Switch label="Auto-save" description="Save the brew log after every change." defaultChecked />
          <Switch label="Notifications" />
          <Switch label="Label first" labelFirst defaultChecked />
          <Switch label="Disabled" disabled />
          <div className="row">
            <Switch size="sm" aria-label="Small switch" defaultChecked />
            <Switch aria-label="Bare switch" />
          </div>
        </div>
      </Example>
      <Example title="Settings card" note="label first">
        <Card title="Privacy" titleSize="md"><div className="stack"><div className="row"><TextPair title="Show my status" description="Teammates see when you are online." className="grow" /><Switch aria-label="Show my status" defaultChecked /></div><div className="row"><TextPair title="Read receipts" className="grow" /><Switch aria-label="Read receipts" defaultChecked /></div><div className="row"><TextPair title="Share analytics" className="grow" /><Switch aria-label="Share analytics" disabled /></div></div></Card>
      </Example>
      <Example title="Disabled and on"><Switch label="Managed by your admin" disabled defaultChecked /></Example>
    </Grid>
  ),
  choice: () => (
    <>
      <div className="stack">
        <TextPair title="Checkbox cards" description="Default card style when unselected, many can be selected." />
        <div className="stack stack--tight">
          <Choice name="addons" value="backups" title="Daily backups" description="Restore any version from the last 30 days." icon="copy" trailing="$5/mo" defaultChecked />
          <Choice name="addons" value="sso" title="Single sign-on" description="SAML and OIDC with your identity provider." icon="user" trailing="$20/mo" />
          <Choice name="addons" value="audit" title="Audit log" description="Every action, exportable." icon="settings" trailing={<Badge color="warning" dot>Beta</Badge>} />
        </div>
        <TextPair title="Radio cards" description="Surface style when unselected, one can be selected." />
        <div className="stack stack--tight">
          <Choice type="radio" name="region" value="us" variant="surface" title="United States" description="us-east-1" defaultChecked />
          <Choice type="radio" name="region" value="eu" variant="surface" title="Europe" description="eu-west-1" />
          <Choice type="radio" name="region" value="ap" variant="surface" title="Asia Pacific" description="ap-southeast-1" disabled />
        </div>
        <TextPair title="Without a control" description="The card alone shows the state." />
        <div className="row">
          <Choice type="radio" name="size" value="s" hideControl title="Small" description="1 vCPU, 2 GB" defaultChecked />
          <Choice type="radio" name="size" value="m" hideControl title="Medium" description="2 vCPU, 4 GB" />
          <Choice type="radio" name="size" value="l" hideControl title="Large" description="4 vCPU, 8 GB" />
        </div>
        <TextPair title="Inline tags" description="Button-sized checkboxes for picking several." />
        <div className="row">
          {["Design", "Engineering", "Marketing", "Sales", "Support", "Research"].map((tag, i) => (
            <Choice key={tag} inline name="tags" value={tag} title={tag} defaultChecked={i < 2} />
          ))}
        </div>
        <TextPair title="Inline radios" description="With icons, and a version without the control." />
        <div className="row">
          <Choice inline type="radio" name="view" value="list" icon="copy" title="List" defaultChecked />
          <Choice inline type="radio" name="view" value="board" icon="settings" title="Board" />
          <Choice inline type="radio" name="view" value="calendar" icon="sun" title="Calendar" />
        </div>
        <div className="row">
          {["XS", "S", "M", "L", "XL"].map((size, i) => (
            <Choice key={size} inline hideControl type="radio" name="tshirt" value={size} title={size} defaultChecked={i === 2} />
          ))}
        </div>
      </div>
      <Example title="Plain, in a question">
        <Card title="How did you hear about us?" titleSize="md"><div>{["A friend or colleague", "Search", "Social media", "Somewhere else"].map((o, i) => <Choice key={o} type="radio" variant="plain" name="ks-source" value={o} title={o} defaultChecked={i === 1} />)}</div></Card>
      </Example>
    </>
  ),
  slider: SliderExamples,
  "color-picker": ColorPickerExamples,
  autocomplete: AutocompleteExamples,
  "token-input": TokenInputExamples,
  token: () => (
    <div className="stack">
      <div className="row">
        <Token label="Badge token" />
        <Token label="With icon" icon="user" onRemove={() => {}} />
        <Token label="Required" meta="required" onRemove={() => {}} />
        <Token variant="default" label="Default" onRemove={() => {}} /><Token variant="outline" label="Outline" onRemove={() => {}} />
        <Token variant="default" label="Default with menu" meta="required" onRemove={() => {}} menu={<ListItem label="Option" />} />
      </div>
      <div className="row">
        <Token size="sm" label="Small" />
        <Token size="sm" variant="outline" label="Small, removable" onRemove={() => {}} />
        <Token label="Several icons" icon={["star", "eyeOff", "checkCheck"]} />
        <Token variant="default" icon="mail" label="ada@example.com" onRemove={() => {}} />
        <Token variant="outline" icon="gitBranch" label="feature/checkout" menu={<ListItem icon="copy" label="Copy name" />} />
      </div>
    </div>
  ),
  "drop-zone": DropZoneExamples,
  calendar: () => <><States slug="calendar" more={{ "German, week from Monday": { locale: "de-DE" }, "Week from Sunday": { weekStartsOn: "0" }, "Today in Kiribati": { today: "Pacific/Kiritimati" }, "Range with reasons": { range: true, reasons: true } }} min={300} /><States slug="calendar" skip min={2000} more={{ "Two months": { months: 2 } }} /></>,
  "date-picker": () => (
    <>
      <States slug="date-picker" more={{ Disabled: { disabled: true }, "Full width": { block: true }, Small: { size: "sm" }, Large: { size: "lg" }, "In German": { locale: "de-DE" }, "Typed, small": { editable: true, size: "sm" }, "Typed, large": { editable: true, size: "lg" }, "Typed, full width": { editable: true, block: true, time: true }, "Typed, disabled": { editable: true, disabled: true }, "Typed, in German": { editable: true, locale: "de-DE" } }} min={240} />
      <Grid min={320}><Example title="In a form, with validation"><MenuDateForm /></Example></Grid>
    </>
  ),
  "date-range-picker": () => (
    <>
      <States slug="date-range-picker" min={320} more={{ "Small, one month": { size: "sm", months: 1, presets: false }, Large: { size: "lg" }, "Typed, small": { editable: true, size: "sm" }, "Typed, large, full width": { editable: true, size: "lg", block: true }, "Typed, disabled": { editable: true, disabled: true } }} />
      <Grid min={320}><Example title="In a form, with validation"><MenuDatesForm /></Example></Grid>
    </>
  ),
  "time-picker": () => (
    <>
      <States slug="time-picker" more={{ "12-hour": { hour12: "true" }, Disabled: { disabled: true }, Small: { size: "sm" }, Large: { size: "lg" } }} min={220} />
      <Grid min={420}><Example title="Opening hours"><Card><div className="stack">{["Monday", "Saturday"].map((day, i) => <div className="row" key={day}><Text className="grow" style={{ minWidth: 80 }}>{day}</Text><TimePicker size="sm" aria-label={`${day} from`} defaultValue={i ? "10:00" : "08:00"} /><TimePicker size="sm" aria-label={`${day} to`} defaultValue={i ? "16:00" : "18:30"} /></div>)}</div></Card></Example></Grid>
    </>
  ),
  "avatar-input": () => <States slug="avatar-input" min={160} more={{ Medium: { size: "md" }, "Large, rounded": { size: "2xl", shape: "rounded", placeholderIcon: "image" } }} />,
  "emoji-input": () => <States slug="emoji-input" min={160} more={{ Round: { shape: "circle", chosen: true }, "Large, rounded": { size: "2xl", shape: "rounded", chosen: true }, Medium: { size: "md" } }} />,
  "image-cropper": () => <States slug="image-cropper" min={420} more={{ "Without zoom": { aspect: "4:3", hideZoom: true } }} />,
  "number-input": () => (
    <>
      <States slug="number-input" min={200} more={{ "No stepper": { label: "Port", min: 1, max: 65535, hideStepper: true }, Disabled: { disabled: true }, "Extra small": { size: "xs" }, Large: { size: "lg" } }} />
      <Grid min={200}>
        <Example title="Icon and leading letter"><div className="row" style={{ flexWrap: "nowrap" }}><NumberInput size="sm" hideStepper leading="W" defaultValue={320} aria-label="Width" /><NumberInput size="sm" hideStepper icon="blend" defaultValue={80} unit="%" aria-label="Opacity" /></div></Example>
        <Example title="Mixed values"><NumberInput mixed aria-label="Corner radius" /></Example>
        <Example title="Error"><Field label="Quantity" error hint="Only 12 left in stock."><NumberInput defaultValue={15} min={1} /></Field></Example>
      </Grid>
    </>
  ),
  "password-input": () => (
    <>
      <States slug="password-input" more={{ Disabled: { strength: false, disabled: true } }} />
      <Grid>
        <Example title="Strong"><Field label="New password"><PasswordInput strength defaultValue="Tr4in-window-Kettle!" /></Field></Example>
        <Example title="Weak"><Field label="New password"><PasswordInput strength defaultValue="abc" /></Field></Example>
        <Example title="Error"><Field label="Password" error hint="That password is not right."><PasswordInput defaultValue="letmein" /></Field></Example>
      </Grid>
    </>
  ),
  "phone-input": PhoneExamples,
  "one-time-code-input": OneTimeCodeExamples,
  rating: () => (
    <>
      <States slug="rating" min={260} more={{ Small: { size: "sm", half: false, value: 4 }, Disabled: { disabled: true }, "Out of ten": { max: 10, value: 7, half: false, size: "sm" } }} />
      <Grid>
        <Example title="A review">
          <Card>
            <div className="stack">
              <div className="row"><TextPair leading={<Avatar name="Radia Perlman" />} title="Radia Perlman" description="Verified buyer" className="grow" /><RelativeTime date={starting} /></div>
              <Rating readOnly value={4.5} size="sm" aria-label="Rating" />
              <Text relaxed>Grinds evenly and is quiet enough for an open office. The hopper could be bigger.</Text>
            </div>
          </Card>
        </Example>
      </Grid>
    </>
  ),
  "filter-bar": () => <States slug="filter-bar" min={2000} more={{ "With a sort menu": { trailing: true } }} />,
};
