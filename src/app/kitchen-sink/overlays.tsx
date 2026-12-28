"use client";

import { useState } from "react";
import {
  Avatar, Badge, Button, Confirmer, Field, HoverCard, Input, Kbd, List, ListItem, Modal, Popover, Rating, Segmented, Swatch, Text, TextPair, Tooltip,
  confirm,
} from "@/components";
import { Example, Grid, States, type Examples } from "./lib";

function ModalExamples() {
  const [modal, setModal] = useState<"sm" | "md" | "lg" | "xl" | "full" | null>(null);
  return (
    <>
      <div className="row">
        <Button onClick={() => setModal("sm")}>Alert <Badge>sm</Badge></Button>
        <Button onClick={() => setModal("md")}>Form <Badge>md</Badge></Button>
        <Button onClick={() => setModal("lg")}>Scrolling <Badge>lg</Badge></Button>
        <Button onClick={() => setModal("xl")}>Wide <Badge>xl</Badge></Button>
        <Button onClick={() => setModal("full")}>Full <Badge>full</Badge></Button>
      </div>
      <Modal
        open={modal === "sm"}
        onClose={() => setModal(null)}
        size="sm"
        title="Delete workspace?"
        description="This cannot be undone."
        hideClose
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button>
            <Button variant="fill" color="danger" icon="trash" onClick={() => setModal(null)}>Delete</Button>
          </>
        }
      />
      <Modal
        open={modal === "md"}
        onClose={() => setModal(null)}
        title="Invite a teammate"
        description="They will get an email with a link to join."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button>
            <Button variant="fill" color="primary" onClick={() => setModal(null)}>Send invite</Button>
          </>
        }
      >
        <div className="stack">
          <Field label="Email">
            <Input type="email" placeholder="name@company.com" />
          </Field>
          <Field label="Role">
            <Segmented block items={[{ value: "viewer", label: "Viewer" }, { value: "editor", label: "Editor" }, { value: "admin", label: "Admin" }]} />
          </Field>
        </div>
      </Modal>
      <Modal
        open={modal === "lg"}
        onClose={() => setModal(null)}
        size="lg"
        title="Terms of service"
        description="Scroll to read everything."
        footer={<Button variant="fill" color="primary" onClick={() => setModal(null)}>I agree</Button>}
      >
        <div className="stack">
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i}>
              Section {i + 1}. Body text inside a large modal scrolls within the modal while the header
              and footer stay fixed. This keeps the actions reachable however long the content is.
            </p>
          ))}
        </div>
      </Modal>
      <Modal
        open={modal === "xl"}
        onClose={() => setModal(null)}
        size="xl"
        title="Wide modal"
        description="Room for two columns."
        footer={<Button variant="fill" color="primary" onClick={() => setModal(null)}>Done</Button>}
      >
        <div className="showcase" style={{ padding: 0, minHeight: 0 }}>
          <List bordered>
            <ListItem icon="user" label="Profile" selected />
            <ListItem icon="settings" label="Settings" />
            <ListItem icon="copy" label="Duplicate" />
          </List>
          <div className="stack">
            <Field label="Name">
              <Input defaultValue="Ada Lovelace" />
            </Field>
            <Field label="Handle">
              <Input prepend="@" defaultValue="ada" />
            </Field>
          </div>
        </div>
      </Modal>
      <Modal open={modal === "full"} onClose={() => setModal(null)} size="full" title="Full size" description="Takes most of the viewport.">
        <div className="stack">
          <p>Useful for editors, previews and anything that needs room.</p>
          <List bordered>
            <ListItem icon="user" label="Profile" />
            <ListItem icon="settings" label="Settings" />
          </List>
        </div>
      </Modal>
    </>
  );
}

function PopoverExamples() {
  const [rating, setRating] = useState(4);
  return (
    <>
      <States slug="popover" min={200} more={{ "Aligned to the end": { align: "end", label: "Filter, end" }, "Opens upwards": { side: "top", label: "Filter, top" } }} />
      <Grid min={200}>
        <Example title="Icon trigger"><Popover icon="circleHelp" variant="ghost" triggerLabel="What is churn?" width={240} content={<TextPair title="Churn" description="Customers who cancelled this month, divided by those you started with." />} /></Example>
        <Example title="Small form">
          <Popover label={`Rated ${rating}`} icon="star" size="sm" content={(close) => <div className="stack stack--tight"><Rating value={rating} onChange={setRating} aria-label="Your rating" /><Button size="sm" variant="fill" color="primary" onClick={close}>Done</Button></div>} />
        </Example>
        <Example title="Your own trigger"><Popover content={<Swatch color="hsl(226 100% 59%)" name="--color-primary" />} trigger={(t) => <Button {...t} variant="outline" icon="palette">Brand color</Button>} /></Example>
      </Grid>
    </>
  );
}

function ConfirmExamples() {
  const [answer, setAnswer] = useState("");
  return (
    <>
      {/* The last registry state mounts its own Confirmer; the page has one here. */}
      <States slug="confirm-dialog" skip={["await confirm()"]} min={220} />
      <Example title="await confirm()">
        <div className="row">
          <Button color="danger" icon="trash" onClick={async () => setAnswer((await confirm({ title: "Discard changes?", description: "Your edits since the last save will be lost.", confirmLabel: "Discard", danger: true })) ? "Discarded" : "Kept")}>Discard draft</Button>
          <Text as="span" size="sm" tone="muted" role="status">{answer}</Text>
        </div>
      </Example>
      <Confirmer />
    </>
  );
}

export const overlays: Examples = {
  modal: ModalExamples,
  tooltip: () => (
    <div className="stack">
      <div className="row">
        <Tooltip content="Tooltip on top">
          <Button variant="outline">Top</Button>
        </Tooltip>
        <Tooltip content="Tooltip below" side="bottom">
          <Button variant="outline">Bottom</Button>
        </Tooltip>
        <Tooltip content="To the left" side="left">
          <Button variant="outline">Left</Button>
        </Tooltip>
        <Tooltip content="To the right, with a longer text that wraps onto two lines" side="right">
          <Button variant="outline">Right</Button>
        </Tooltip>
        <Tooltip content="Settings">
          <Button icon="settings" aria-label="Settings" />
        </Tooltip>
        <Tooltip content="Ada Lovelace, online">
          <Avatar name="Ada Lovelace" presence="online" />
        </Tooltip>
      </div>
      <States slug="tooltip" />
      <Text>Works on inline text too: ships with <Tooltip content="Web Content Accessibility Guidelines"><span tabIndex={0} style={{ textDecoration: "underline dotted" }}>WCAG</span></Tooltip> AA contrast, or press <Tooltip content={<>Save <Kbd keys={["⌘", "S"]} /></>}><Button size="sm">Save</Button></Tooltip>.</Text>
    </div>
  ),
  "hover-card": () => (
    <Grid min={320}>
      <div className="stack">
        <Text as="div" relaxed>
          The extraction notes were written by{" "}
          <HoverCard
            content={
              <div className="stack stack--tight">
                <div className="row">
                  <Avatar name="Ada Lovelace" size="lg" presence="online" />
                  <TextPair title="Ada Lovelace" description="Head of Brewing, Analytical Coffee Co." />
                </div>
                <Text size="sm" tone="muted" relaxed>
                  Runs the sensory lab and writes most of the extraction guides. Joined in 2021, based in London.
                </Text>
                <div className="row">
                  <Badge color="success" dot>Online</Badge>
                  <Badge>12 guides</Badge>
                </div>
              </div>
            }
          >
            <a className="link" href="#">Ada Lovelace</a>
          </HoverCard>{" "}
          and reviewed by{" "}
          <HoverCard
            side="bottom"
            content={
              <div className="row">
                <Avatar name="Grace Hopper" presence="away" />
                <TextPair title="Grace Hopper" description="Roaster · Away until 3 PM" className="grow" />
                <Tooltip content="Open profile">
                  <Button size="sm" variant="ghost" icon="arrowUpRight" aria-label="Open profile" />
                </Tooltip>
              </div>
            }
          >
            <a className="link" href="#">Grace Hopper</a>
          </HoverCard>
          , who both keep tabs on the brew logs.
        </Text>
        <Text size="sm" tone="subtle">Hover a name for half a second. You can move onto the card without it closing.</Text>
      </div>
      <Example title="Aligned to the start, with an image">
        <Text as="div">Next retreat: <HoverCard side="bottom" align="start" width={260} content={
          <div className="stack stack--tight">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/fjord.jpg" alt="" style={{ width: "100%", borderRadius: "var(--radius)" }} />
            <TextPair title="Nærøyfjord, Norway" description="4 nights · June 12 to 16" />
          </div>
        }><a className="link" href="#hover-card">Nærøyfjord</a></HoverCard></Text>
      </Example>
    </Grid>
  ),
  popover: PopoverExamples,
  drawer: () => (
    <States slug="drawer" min={180} more={{ "With a footer": { footer: true }, "Custom header": { header: true }, "From the left": { side: "left" }, "From the bottom": { side: "bottom" }, "Inset, resizable": { inset: true, resizable: true }, Large: { size: "lg", footer: true } }} />
  ),
  "confirm-dialog": ConfirmExamples,
  "notification-center": () => <States slug="notification-center" min={180} more={{ "Aligned to the start": { align: "start" }, "Cannot be dismissed": { dismissible: false } }} />,
};
