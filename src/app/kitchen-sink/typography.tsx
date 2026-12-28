"use client";

import {
  Blockquote, Button, Card, Checkbox, DataList, Divider, Dropdown, Icon, IconProvider, Kbd, ListItem, Switch, Text, TextPair,
} from "@/components";
import { Example, Grid, States, type Examples } from "./lib";

function TextExamples() {
  return (
    <Grid min={360}>
      <Example title="Scale and tones">
        <div className="stack stack--tight">
          <Text size="display">Display heading</Text>
          <Text size="title">Title heading</Text>
          <Text size="lg">Large text, 16px by default.</Text>
          <Text>
            Body text at 14px with 120% line height. Includes a{" "}
            <a className="link" href="#">link</a> and <code className="code">inline code</code>.
          </Text>
          <Text size="sm" tone="muted">Small muted text, 12px.</Text>
          <Text size="label" tone="subtle">Label text</Text>
          <Text mono tone="muted">Secondary font: IBM Plex Mono</Text>
          <Text relaxed tone="muted">
            A relaxed paragraph uses the relaxed line height token. It is useful for longer
            blocks of reading text where 120% would feel cramped.
          </Text>
        </div>
      </Example>
      <Example title="An article">
        <div className="stack">
          <Text size="label" tone="subtle">Brewing guide</Text>
          <Text as="p" size="title">Why your pour-over tastes sour</Text>
          <Text as="p" relaxed>Sourness is almost always under-extraction: the water left before the sugars did. Grind finer, pour slower or brew hotter, but change <strong>one thing at a time</strong>.</Text>
          <Text as="p" size="sm" tone="muted">6 min read · Updated March 15</Text>
        </div>
      </Example>
      <Example title="Weights">
        <div className="stack stack--tight">
          <Text weight="regular">Regular weight</Text>
          <Text weight="medium">Medium weight</Text>
          <Text weight="bold">Bold weight</Text>
        </div>
      </Example>
      <Example title="Numeric" note="digits line up">
        <div className="stack stack--tight" style={{ textAlign: "end", width: "fit-content" }}>
          <Text numeric>$1,111.10</Text>
          <Text numeric>$48,209.75</Text>
          <Text numeric weight="medium">$49,320.85</Text>
        </div>
      </Example>
    </Grid>
  );
}

function TextPairExamples() {
  return (
    <>
      <Grid>
        <Example title="Sizes">
          <div className="stack">
            <TextPair size="title" title="Title pair" description="A page or section heading with its subtitle." />
            <TextPair size="lg" title="Large pair" description="Used in card headers." />
            <TextPair title="Default pair" description="A setting name with its explanation." />
            <TextPair size="sm" title="Small pair" description="Compact, used inside list items." />
            <TextPair align="center" title="Centered pair" description="For empty states and dialogs." />
          </div>
        </Example>
        <Example title="In a settings row">
          <Card>
            <div className="stack">
              <div className="row"><TextPair leading={<Icon name="bell" />} title="Push notifications" description="Mentions and direct messages." className="grow" /><Switch defaultChecked aria-label="Push notifications" /></div>
              <Divider />
              <div className="row"><TextPair leading={<Icon name="mail" />} title="Weekly digest" description="Every Monday at 9:00." className="grow" /><Switch aria-label="Weekly digest" /></div>
            </div>
          </Card>
        </Example>
      </Grid>
      <States slug="text-pair" />
    </>
  );
}

/** Another icon set: filled shapes for the few names it maps, Lucide for the rest. */
const shape = (d: string) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={d} /></svg>;
const solidIcons = (name: string) => (name === "star" ? shape("M12 2l3 7 7 .6-5.300 4.700 1.700 7.200L12 17.500 5.600 21.500l1.700-7.200L2 9.600 9 9z") : name === "chevronDown" ? shape("M5 8h14l-7 9z") : name === "check" ? shape("M9 20L2 13l3-3 4 4L19 4l3 3z") : undefined);

function IconExamples() {
  return (
    <>
      <Grid>
        <Example title="Follows the text size and color">
          <div className="row">
            <Text size="sm" tone="muted"><Icon name="clock" /> 3 min</Text>
            <Text><Icon name="mapPin" /> Lisbon</Text>
            <Text size="title"><Icon name="coffee" /> Brews</Text>
            <span style={{ color: "var(--color-danger)" }}><Icon name="alertTriangle" label="Warning" /></span>
            <span style={{ color: "var(--color-success)" }}><Icon name="checkCircle" label="Done" /></span>
          </div>
        </Example>
        <Example title="IconProvider" note="another icon set for everything inside">
          <IconProvider render={solidIcons}>
            <div className="row">
              <Button icon="star">Favorite</Button>
              <Dropdown label="Sort"><ListItem icon="check" label="Newest" selected /><ListItem label="Oldest" /></Dropdown>
              <Checkbox label="Only mine" defaultChecked />
            </div>
          </IconProvider>
        </Example>
      </Grid>
      <States slug="icon" min={4000} />
    </>
  );
}

function KbdExamples() {
  return (
    <Grid>
      <Example title="In a sentence"><Text as="div">Open the command palette with <Kbd keys={["⌘", "K"]} /></Text></Example>
      <Example title="One key"><Text as="div">Press <Kbd>Esc</Kbd> to close, <Kbd>↵</Kbd> to save</Text></Example>
      <Example title="Shortcut sheet">
        <DataList even divided align="end" size="sm" items={[
          { label: "Search", value: <Kbd keys={["⌘", "K"]} /> },
          { label: "New issue", value: <Kbd>C</Kbd> },
          { label: "Go to inbox", value: <Kbd keys={["G", "I"]} /> },
          { label: "Undo", value: <Kbd keys={["⌘", "Z"]} /> },
          { label: "Redo", value: <Kbd keys={["⇧", "⌘", "Z"]} /> },
        ]} />
      </Example>
    </Grid>
  );
}

export const typography: Examples = {
  text: TextExamples,
  "text-pair": TextPairExamples,
  icon: IconExamples,
  kbd: KbdExamples,
  blockquote: () => (
    <Grid min={320}>
      <Blockquote>Design is not just what it looks like and feels like. Design is how it works.</Blockquote>
      <Blockquote cite="Steve Jobs">The people who are crazy enough to think they can change the world are the ones who do.</Blockquote>
      <Blockquote size="sm" cite="Dieter Rams" href="https://example.com/rams">Good design is as little design as possible.</Blockquote>
      <Blockquote size="lg" cite="Antoine de Saint-Exupéry">Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.</Blockquote>
    </Grid>
  ),
  link: () => (
    <Grid>
      <Example title="In text"><Text relaxed>By continuing you agree to the <a className="link" href="#link">Terms of service</a> and <a className="link" href="#link">Privacy policy</a>.</Text></Example>
      <Example title="Small and muted"><Text size="sm" tone="muted">Need help? <a className="link" href="#link">Contact support</a></Text></Example>
      <Example title="As a button"><div className="row"><Button href="#link" variant="ghost" trailingIcon="arrowUpRight">Open the docs</Button><Button href="#link" variant="fill" color="primary">Get started</Button></div></Example>
    </Grid>
  ),
  code: () => (
    <Grid>
      <Example title="In text"><Text>Run <code className="code">npm install</code> to get started.</Text></Example>
      <Example title="Small"><Text size="sm" tone="muted">Set <code className="code">STRIPE_SECRET_KEY</code> before deploying.</Text></Example>
      <Example title="In a list"><DataList size="sm" items={[{ label: <code className="code">--radius</code>, value: "Corner radius of controls" }, { label: <code className="code">--space-unit</code>, value: "Base of all spacing" }]} /></Example>
    </Grid>
  ),
};
