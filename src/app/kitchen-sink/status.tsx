"use client";

import { useState } from "react";
import {
  Avatar, Badge, Banner, Button, Card, CircularProgress, EmptyState, Field, Input, List, ListItem, Progress, Segmented, Shimmer, Spinner, Steps, Text,
  TextPair, Toaster, toast, type ToastPosition,
} from "@/components";
import { Example, Grid, States, type Examples } from "./lib";

function ToastExamples() {
  const [toastPosition, setToastPosition] = useState<ToastPosition>("bottom-right");
  return (
    <>
      <div className="stack">
        <TextPair title="Toasts" description="Call toast() from anywhere. New toasts stack in the corner showing only the latest; hover the stack to spread it into a list. Temporary toasts leave on their own, permanent and urgent ones wait to be dismissed, and urgent ones never stack." />
        <Field label="Position">
          <Example scroll>
            <Segmented
              size="sm"
              value={toastPosition}
              onChange={(v) => setToastPosition(v as ToastPosition)}
              items={["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"].map((p) => ({ value: p, label: p.replace("-", " ") }))}
            />
          </Example>
        </Field>
        <div className="row">
          <Button onClick={() => toast({ title: "Brew log saved", description: "Your notes for today's V60 are in the log.", color: "success" })}>Temporary</Button>
          <Button onClick={() => toast({ title: "Grinder needs cleaning", description: "It has been 30 brews since the last clean.", color: "warning", mode: "permanent" })}>Permanent</Button>
          <Button color="danger" onClick={() => toast({ title: "Water heater offline", description: "Brewing is paused until it reconnects.", color: "danger", mode: "urgent" })}>Urgent</Button>
          <Button
            onClick={() =>
              toast({
                title: "Recipe updated",
                description: "Water temperature changed to 96°C.",
                color: "primary",
                mode: "permanent",
                dismissible: false,
                actions: (dismiss) => (
                  <>
                    <Button size="sm" variant="fill" color="primary" onClick={dismiss}>Got it</Button>
                    <Button size="sm" variant="ghost" onClick={dismiss}>Undo</Button>
                  </>
                ),
              })
            }
          >
            With actions
          </Button>
          <Button
            onClick={() =>
              toast({
                mode: "permanent",
                content: (dismiss) => (
                  <div className="row" style={{ padding: "var(--space-3) var(--card-h-padding)" }}>
                    <Avatar name="Grace Hopper" presence="online" />
                    <TextPair title="Grace Hopper" description="Just joined the tasting session." className="grow" />
                    <Button size="sm" variant="fill" color="primary" onClick={dismiss}>Join</Button>
                  </div>
                ),
              })
            }
          >
            Custom content
          </Button>
          <Button variant="ghost" onClick={() => toast.clear()}>Clear all</Button>
        </div>
      </div>
      <Toaster position={toastPosition} />
    </>
  );
}

function UploadProgress() {
  const [value, setValue] = useState(35);
  return (
    <div className="stack stack--tight">
      <div className="row"><Text size="sm" className="grow">menu-photos.zip</Text><Text size="sm" tone="muted" numeric>{value}%</Text></div>
      <Progress value={value} color={value === 100 ? "success" : "primary"} label="Uploading menu-photos.zip" />
      <div className="row"><Button size="sm" onClick={() => setValue((v) => (v === 100 ? 0 : Math.min(100, v + 15)))}>{value === 100 ? "Start over" : "Next chunk"}</Button></div>
    </div>
  );
}

function StepsExamples() {
  const [step, setStep] = useState(2);
  return (
    <Grid>
      <Example title="Not started"><Steps total={5} current={0} /></Example>
      <Example title="Halfway"><Steps total={5} current={3} /></Example>
      <Example title="Done"><Steps total={5} current={5} /></Example>
      <Example title="Many"><Steps total={12} current={7} /></Example>
      <Example title="In onboarding">
        <Card>
          <div className="stack">
            <div className="row"><Text size="sm" tone="muted" className="grow">Step {step} of 4</Text><Steps total={4} current={step} /></div>
            <TextPair title={["Name your workspace", "Invite your team", "Connect a calendar", "You are all set"][step - 1]} description="You can change this later in Settings." />
            <div className="row"><Button size="sm" disabled={step === 1} onClick={() => setStep(step - 1)}>Back</Button><Button size="sm" variant="fill" color="primary" disabled={step === 4} onClick={() => setStep(step + 1)}>Continue</Button></div>
          </div>
        </Card>
      </Example>
    </Grid>
  );
}

export const status: Examples = {
  badge: () => (
    <div className="stack">
      <TextPair title="Variants" description="Same axes as buttons: default, fill, flat, outline and ghost, each combined with a color." />
      <div className="row">
        <Badge>Default</Badge>
        <Badge variant="fill">Fill</Badge>
        <Badge variant="flat">Flat</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="ghost">Ghost</Badge>
        <Badge icon="check">With icon</Badge>
        <Badge dot>With dot</Badge>
      </div>
      {(["primary", "success", "warning", "danger"] as const).map((c) => (
        <div className="row" key={c}>
          <Badge color={c} dot>Default</Badge>
          <Badge variant="fill" color={c}>Fill</Badge>
          <Badge variant="flat" color={c} dot>Flat</Badge>
          <Badge variant="outline" color={c} dot>Outline</Badge>
          <Badge variant="ghost" color={c} icon="check">Ghost</Badge>
        </div>
      ))}
      <div className="row">
        <Badge color="success" icon="trendingUp">12.4%</Badge>
        <Badge variant="outline" icon="gitBranch">main</Badge>
        <Badge variant="fill" color="danger">99+</Badge>
        <Badge variant="flat" color="primary">New</Badge>
        <Badge variant="flat" color="warning" icon="clock">Due today</Badge>
      </div>
    </div>
  ),
  banner: () => (
    <div className="stack">
      <div className="stack">
        <TextPair title="Flat, the default" description="Card-shaped messages using the badge color scheme, with a default icon per color." />
        <div className="stack stack--tight">
          <Banner color="primary" title="A new software update is available." />
          <Banner color="success" title="Your changes have been saved." />
          <Banner color="warning" title="Your trial expires in 3 days." description="Upgrade to keep access to all features." />
          <Banner color="danger" title="Payment failed." description="Update your billing information to continue." />
        </div>
        <TextPair title="With actions and dismiss" description="Actions sit at the end; the dismiss button pulls into the padding." />
        <div className="stack stack--tight">
          <Banner color="warning" title="Your trial expires in 3 days." description="Upgrade to keep access to all features." actions={<Button size="sm" variant="fill" color="warning">Upgrade</Button>} onDismiss={() => {}} />
          <Banner title="Maintenance on Sunday at 02:00 UTC." description="Expect a few minutes of downtime." onDismiss={() => {}} />
        </div>
        <TextPair title="Other variants" description="default, fill, outline and ghost, same as badges." />
        <div className="stack stack--tight">
          <Banner variant="default" color="success" title="Default: page background with a neutral border." />
          <Banner variant="fill" color="danger" title="Fill: solid color with contrasting text." description="Best for one urgent message." />
          <Banner variant="outline" color="primary" title="Outline: colored border on a transparent background." />
          <Banner variant="ghost" color="warning" title="Ghost: just the icon and text." />
        </div>
      </div>
      <States slug="banner" min={420} skip more={{ "Actions below": { color: "primary", title: "Two-factor authentication is off.", description: "Turn it on to protect your workspace.", actions: true, actionsPosition: "bottom" }, "Fill, with an action": { variant: "fill", color: "primary", title: "Version 3 is here.", description: "See what changed.", actions: true, dismissible: true } }} />
    </div>
  ),
  toast: ToastExamples,
  progress: () => (
    <>
      <States slug="progress" scroll more={{ Success: { value: 100, color: "success" }, Small: { size: "sm", showValue: false }, Large: { size: "lg", color: "primary" } }} />
      <Grid><Example title="Upload"><UploadProgress /></Example></Grid>
    </>
  ),
  "circular-progress": () => (
    <>
      <States slug="circular-progress" min={160} />
      <Grid>
        <Example title="Every size"><div className="row">{(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((s, i) => <CircularProgress key={s} size={s} value={20 + i * 14} color="primary" showValue={i > 2} label={`Size ${s}`} />)}</div></Example>
        <Example title="In a list">
          <List bordered>
            <ListItem leading={<CircularProgress size="xs" value={100} color="success" label="Profile" />} label="Complete your profile" trailing="Done" />
            <ListItem leading={<CircularProgress size="xs" value={50} color="primary" label="Invites" />} label="Invite two teammates" trailing="1 of 2" />
            <ListItem leading={<CircularProgress size="xs" value={0} label="Import" />} label="Import your data" trailing="Not started" />
          </List>
        </Example>
      </Grid>
    </>
  ),
  spinner: () => (
    <Grid min={220}>
      <Example title="Sizes"><div className="row"><Spinner size="sm" /><Spinner /><Spinner size="lg" /></div></Example>
      <Example title="With text"><div className="row"><Spinner size="sm" label="Syncing" /><Text size="sm" tone="muted">Syncing 48 contacts…</Text></div></Example>
      <Example title="In a button"><Button disabled leading={<Spinner size="sm" label="Deploying" />}>Deploying</Button></Example>
      <Example title="In a field"><Input defaultValue="acme-coffee" aria-label="Workspace address" trailing={<Spinner size="sm" label="Checking" />} /></Example>
      <Example title="Loading a panel"><Card><div className="stack" style={{ alignItems: "center" }}><Spinner size="lg" /><Text size="sm" tone="muted">Loading report</Text></div></Card></Example>
    </Grid>
  ),
  shimmer: () => (
    <Grid>
      <Example title="In progress"><Shimmer>Thinking about the next step…</Shimmer></Example>
      <Example title="Muted and small"><Text size="sm" tone="muted"><Shimmer>Searching 214 documents</Shimmer></Text></Example>
      <Example title="As a title"><Text size="title"><Shimmer>Writing your report</Shimmer></Text></Example>
      <Example title="Finished" note="active is off"><Shimmer active={false}>Thought for 12 seconds</Shimmer></Example>
    </Grid>
  ),
  skeleton: () => (
    <States slug="skeleton" more={{ Circle: { example: "single", shape: "circle" }, Block: { example: "single", shape: "rect" } }} />
  ),
  "empty-state": () => (
    <>
      <States slug="empty-state" min={340} />
      <Grid min={340}>
        <Example title="Error, in a card"><Card><EmptyState size="sm" icon="cloudOff" title="Could not load invoices" description="Check your connection and try again." actions={<Button size="sm" icon="refresh">Retry</Button>} /></Card></Example>
        <Example title="All done"><Card><EmptyState size="sm" icon="inbox" title="Inbox zero" description="Nothing needs your attention." /></Card></Example>
      </Grid>
    </>
  ),
  steps: StepsExamples,
};
