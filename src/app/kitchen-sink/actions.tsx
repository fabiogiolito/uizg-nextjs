"use client";

import { useState } from "react";
import {
  Avatar, Badge, Button, ButtonGroup, Choice, CopyButton, Dropdown, Input, Kbd, ListItem, Select, Spinner, TextPair, ToggleButton, Toolbar,
  ToolbarGroup, ToolbarSeparator,
} from "@/components";
import { Example, Grid, States, type Examples } from "./lib";

function ButtonExamples() {
  const [saving, setSaving] = useState(false);
  return (
    <div className="stack">
      <TextPair title="Variants" description="default, fill, outline, flat and ghost, without a color." />
      <div className="row">
        <Button>Default</Button>
        <Button variant="fill">Fill</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="flat">Flat</Button>
        <Button variant="ghost">Ghost</Button>
        <Button disabled>Disabled</Button>
      </div>
      <TextPair title="Colors" description="Each row is one color across the variants. On the default variant a color only tints the label." />
      {(["primary", "success", "warning", "danger"] as const).map((c) => (
        <div className="row" key={c}>
          <Button color={c}>Default</Button>
          <Button variant="fill" color={c}>Fill</Button>
          <Button variant="outline" color={c}>Outline</Button>
          <Button variant="flat" color={c}>Flat</Button>
          <Button variant="ghost" color={c}>Ghost</Button>
        </div>
      ))}
      <div className="row">
        <Button size="sm" icon="plus">Small</Button>
        <Button icon="plus">Medium</Button>
        <Button size="lg" icon="plus">Large</Button>
        <Button variant="fill" color="primary" trailingIcon="arrowRight">Continue</Button>
      </div>
      <div className="row">
        <Button size="sm" icon="settings" aria-label="Settings" />
        <Button icon="settings" aria-label="Settings" />
        <Button size="lg" icon="settings" aria-label="Settings" />
        <Button variant="fill" color="primary" icon="check" aria-label="Confirm" />
        <Button variant="ghost" icon="trash" aria-label="Delete" />
      </div>
      <Grid>
        <Example title="Every size, down to xs">
          <div className="row">
            {(["xs", "sm", "md", "lg"] as const).map((size) => <Button key={size} size={size} variant="outline" icon="download">Export</Button>)}
          </div>
        </Example>
        <Example title="Disabled, by variant">
          <div className="row">
            {(["default", "fill", "outline", "flat", "ghost"] as const).map((v) => <Button key={v} disabled variant={v} color="primary">Save</Button>)}
          </div>
        </Example>
        <Example title="Loading" note="click to save">
          <Button variant="fill" color="primary" disabled={saving} leading={saving ? <Spinner size="sm" label="Saving" /> : undefined} onClick={() => { setSaving(true); setTimeout(() => setSaving(false), 1500); }}>{saving ? "Saving…" : "Save changes"}</Button>
        </Example>
        <Example title="Full width, with leading and trailing content">
          <div className="stack stack--tight">
            <Button block leading={<Avatar name="Ada Lovelace" size="xs" />} trailingIcon="chevronsUpDown">Ada Lovelace</Button>
            <Button block variant="ghost" icon="search" trailing={<Kbd keys={["⌘", "K"]} />}>Search</Button>
            <Button block variant="ghost" active icon="inbox" trailing={<Badge color="primary">12</Badge>}>Inbox</Button>
          </div>
        </Example>
        <Example title="With badges">
          <div className="row">
            <Button icon="user">
              Inbox <Badge color="primary">12</Badge>
            </Button>
            <Button variant="fill" color="primary" icon="plus">
              Deploy <Badge color="warning" dot>Beta</Badge>
            </Button>
            <Button variant="outline">
              Filters <Badge>3</Badge>
            </Button>
          </div>
        </Example>
      </Grid>
    </div>
  );
}

function ButtonGroupExamples() {
  const [quantity, setQuantity] = useState(2);
  return (
    <div className="stack">
      <div className="row">
        <ButtonGroup>
          <Button variant="flat" icon="copy">Copy</Button>
          <Button variant="flat" icon="edit">Cut</Button>
          <Button variant="flat" icon="file">Paste</Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="fill" color="primary">Save</Button>
          <Dropdown variant="fill" color="primary" hideChevron icon="chevronDown" triggerLabel="More save options" align="right">
            <ListItem label="Save and close" />
            <ListItem label="Save as template" />
          </Dropdown>
        </ButtonGroup>
        <ButtonGroup>
          <Button icon="arrowLeft" aria-label="Previous" />
          <Button>Today</Button>
          <Button icon="arrowRight" aria-label="Next" />
        </ButtonGroup>
        <ButtonGroup>
          {["Day", "Week", "Month"].map((v) => (
            <Choice key={v} inline hideControl type="radio" name="range" value={v.toLowerCase()} title={v} defaultChecked={v === "Week"} />
          ))}
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="fill" color="danger" icon="trash">Delete</Button>
          <Button variant="fill" color="danger" icon="chevronDown" aria-label="Delete options" />
        </ButtonGroup>
        <ButtonGroup>
          <Button icon="minus" aria-label="Decrease" onClick={() => setQuantity((q) => Math.max(0, q - 1))} />
          <Input type="number" min={0} value={quantity} onChange={(e) => setQuantity(Math.max(0, Number(e.target.value) || 0))} aria-label="Quantity" style={{ width: 74 }} />
          <Button icon="plus" aria-label="Increase" onClick={() => setQuantity((q) => q + 1)} />
        </ButtonGroup>
        <ButtonGroup>
          <Input prepend="$" mono defaultValue="120.00" aria-label="Amount" style={{ width: 151 }} />
          <Select look="button" defaultValue="usd" options={[{ value: "usd", label: "USD" }, { value: "eur", label: "EUR" }, { value: "gbp", label: "GBP" }]} aria-label="Currency" />
        </ButtonGroup>
      </div>
      <Grid>
        <Example title="Full width"><ButtonGroup block><Button icon="thumbsUp">Approve</Button><Button icon="messageSquare">Comment</Button><Button icon="x">Reject</Button></ButtonGroup></Example>
        <Example title="Small, outline"><ButtonGroup><Button size="sm" variant="outline" icon="zoomOut" aria-label="Zoom out" /><Button size="sm" variant="outline">100%</Button><Button size="sm" variant="outline" icon="zoomIn" aria-label="Zoom in" /></ButtonGroup></Example>
      </Grid>
    </div>
  );
}

function ActionBarExamples() {
  return (
    <>
      <States slug="action-bar" min={420} skip={["In a header row"]} more={{ "Small, narrow": { width: 260, size: "sm" }, "Text only, aligned to the end": { icons: false, justify: "end" }, "Only the menu fits": { width: 120 } }} />
      <States slug="action-bar" scroll={720} min={2000} skip more={{ "In a header row": { header: true, justify: "end", width: 720, size: "sm", icons: false } }} />
    </>
  );
}

export const actions: Examples = {
  button: ButtonExamples,
  "button-group": ButtonGroupExamples,
  "copy-button": () => (
    <div className="stack">
      <div className="row">
        <CopyButton value="npm install uizg">Copy command</CopyButton>
        <CopyButton value="sk_live_4f8a…" variant="outline" copiedLabel="Key copied">Copy API key</CopyButton>
        <CopyButton value={() => new Date().toISOString()} variant="ghost" size="sm">Copy timestamp</CopyButton>
        <CopyButton value={new Promise<string>((r) => setTimeout(() => r("resolved later"), 300))} variant="ghost" size="sm">Copy from promise</CopyButton>
        <CopyButton value="https://example.com/share/abc" aria-label="Copy link" />
        <Input readOnly defaultValue="https://example.com/share/abc" trailing={<CopyButton value="https://example.com/share/abc" size="sm" variant="ghost" aria-label="Copy link" />} />
      </div>
      <States slug="copy-button" skip more={{ "Trailing icon": { iconPosition: "trailing" }, "No icon": { iconPosition: "none", variant: "flat" }, Large: { size: "lg", variant: "fill" } }} />
    </div>
  ),
  "action-bar": ActionBarExamples,
  "toggle-button": () => (
    <>
      <States slug="toggle-button" min={180} />
      <Grid>
        <Example title="Colors, pressed"><div className="row">{(["default", "primary", "success", "warning", "danger"] as const).map((c) => <ToggleButton key={c} color={c} variant="flat" defaultPressed icon="bell">{c[0].toUpperCase() + c.slice(1)}</ToggleButton>)}</div></Example>
        <Example title="Sizes"><div className="row">{(["xs", "sm", "md", "lg"] as const).map((s) => <ToggleButton key={s} size={s} icon="star" defaultPressed={s === "md"}>Starred</ToggleButton>)}</div></Example>
      </Grid>
    </>
  ),
  toolbar: () => (
    <Example scroll><div className="stack">
      <Toolbar aria-label="Formatting">
        <ToolbarGroup>
          {(["alignLeft", "alignCenter", "alignRight"] as const).map((icon, i) => (
            <Choice key={icon} inline hideControl type="radio" name="align" value={icon} icon={icon} title="" defaultChecked={i === 0} aria-label={icon} />
          ))}
        </ToolbarGroup>
        <ToolbarGroup>
          <ToggleButton variant="ghost" icon="dollar" aria-label="Currency" />
          <ToggleButton variant="ghost" icon="percent" aria-label="Percent" />
        </ToolbarGroup>
        <ToolbarGroup>
          <Select look="button" defaultValue="helvetica" options={[{ value: "helvetica", label: "Helvetica" }, { value: "inter", label: "Inter" }, { value: "georgia", label: "Georgia" }]} />
        </ToolbarGroup>
        <ToolbarGroup>
          <Button variant="fill">Save</Button>
        </ToolbarGroup>
      </Toolbar>
      <Toolbar block aria-label="Editor">
        <ToolbarGroup>
          <ToggleButton variant="ghost" icon="bold" aria-label="Bold" defaultPressed />
          <ToggleButton variant="ghost" icon="italic" aria-label="Italic" />
          <ToolbarSeparator />
          <Button variant="ghost" icon="image" aria-label="Insert image" />
          <Button variant="ghost" icon="file" aria-label="Attach file" />
        </ToolbarGroup>
        <ToolbarGroup end>
          <Badge variant="ghost">Saved</Badge>
          <Button variant="fill" color="primary" icon="send">Publish</Button>
        </ToolbarGroup>
      </Toolbar>
      <Toolbar variant="ghost" aria-label="Message">
        <ToolbarGroup><Button variant="ghost" icon="reply">Reply</Button><Button variant="ghost" icon="forward">Forward</Button></ToolbarGroup>
        <ToolbarGroup><Button variant="ghost" icon="archive" aria-label="Archive" /><Button variant="ghost" icon="trash" color="danger" aria-label="Delete" /></ToolbarGroup>
      </Toolbar>
    </div></Example>
  ),
};
