"use client";

import {
  Avatar, Badge, Button, Card, Carousel, Divider, Frame, Icon, List, ListItem, Marquee, MenuBar, Navbar, NavbarLink, PlanCard, SideNav, StatusBar,
  StatusBarItem, Swatch, Text, TextPair, TitleBar, type SideNavProps,
} from "@/components";
import { appMenus } from "./sample";
import { Example, Grid, States, type Examples } from "./lib";

const photo = (src: string, alt: string) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/images/${src}.jpg`} alt={alt} style={{ display: "block", width: "100%", aspectRatio: "3 / 2", objectFit: "cover", borderRadius: "var(--radius)" }} />
);

export const layout: Examples = {
  divider: () => (
    <Grid min={320}>
      <Example title="Weights and spacing"><div className="stack"><Text size="sm" tone="muted">Default weight</Text><Divider /><Text size="sm" tone="muted">Twice the border width</Text><Divider weight="thick" /><Text size="sm" tone="muted">Medium space above and below</Text><Divider spacing="md" /><Text size="sm" tone="muted">Next section</Text></div></Example>
      <Example title="With content"><div className="stack"><Divider>March 15, 2026</Divider><Divider spacing="sm"><Badge>3 new messages</Badge></Divider><Divider weight="thick">or</Divider></div></Example>
      <Example title="Sign in card">
        <Card><div className="stack"><Button block icon="mail">Continue with email</Button><Divider><Text as="span" size="sm" tone="muted">or</Text></Divider><Button block icon="key">Use a passkey</Button></div></Card>
      </Example>
    </Grid>
  ),
  card: () => (
    <>
      <Grid min={300}>
        <Card title="Production" description="roastery.example.com" trailing={<Badge color="success" dot>Live</Badge>} />
        <Card variant="surface" title="Delete workspace" description="Everything in it is removed for good." footer={<><Button variant="ghost">Cancel</Button><Button variant="fill" color="danger">Delete</Button></>} />
        <Card variant="elevated" title="Elevated card" description="Uses the shadow token instead of a border.">Lifts off the page, for things that float over content.</Card>
        <Card variant="ghost" title="Ghost card" description="No box: content sits on whatever is behind." />
        <Card size="sm" title="Small padding" titleSize="md" description="For dense panels." />
        <Card size="lg" title="Large padding" titleSize="title" description="For a page's main card." />
      </Grid>
      <States slug="card" skip={["Default", "Surface", "Elevated", "With actions", "Row sections"]} min={2000} />
      <States slug="card" skip scroll={560} min={2000} more={{ "Row sections": { sections: "row" } }} />
    </>
  ),
  frame: () => (
    <>
      <Grid min={360}>
        <Frame>
          <Card variant="ghost">
            <TextPair size="lg" title="Section header" description="Brief description about the section" />
          </Card>
          <Card>
            <TextPair size="lg" title="Section title" description="Section description" />
          </Card>
          <Card variant="ghost">
            <Text tone="muted">Footer</Text>
          </Card>
        </Frame>
        <Frame>
          <Card variant="ghost" sizeY="sm">
            <div className="row">
              <TextPair title="Members" description="3 people" className="grow" />
              <Button size="sm" icon="plus">Invite</Button>
            </div>
          </Card>
          <Card size="sm">
            <List>
              <ListItem icon="user" label="Ada Lovelace" trailing={<Badge color="primary">Owner</Badge>} />
              <ListItem icon="user" label="Grace Hopper" trailing="Editor" />
              <ListItem icon="user" label="Alan Turing" trailing="Viewer" />
            </List>
          </Card>
        </Frame>
      </Grid>
      <Frame direction="row"><Card size="sm" grow><TextPair title="Small padding" description="Compact panel" /></Card><Card grow><TextPair title="Medium padding" description="The default" /></Card><Card size="lg" grow><TextPair title="Large padding" description="Roomy panel" /></Card></Frame>
      <Grid min={220}>
        {(["primary", "success", "warning", "danger"] as const).map((color) => (
          <Frame key={color} color={color}><Card variant="ghost" sizeY="sm"><Text size="sm" weight="medium">{{ primary: "Tip", success: "Passed", warning: "Needs review", danger: "Failed" }[color]}</Text></Card><Card size="sm"><Text size="sm" tone="muted">{{ primary: "Rinse the filter first.", success: "48 checks in 2 min.", warning: "1 open comment.", danger: "2 of 48 checks." }[color]}</Text></Card></Frame>
        ))}
      </Grid>
    </>
  ),
  swatch: () => (
    <Grid min={180}>
      {["primary", "success", "warning", "danger", "surface", "border"].map((c) => <Swatch key={c} color={`var(--color-${c})`} name={`--color-${c}`} label="" />)}
      <Swatch size="sm" color="hsl(200 80% 45%)" />
      <Swatch size="lg" color="hsl(226 100% 59% / 0.4)" name="With transparency" />
    </Grid>
  ),
  "plan-card": () => (
    <>
      <States slug="plan-card" min={2000} more={{ Yearly: { billing: "yearly", current: false } }} />
      <Grid min={260}><Example title="On its own"><PlanCard name="Team" price="$24" period="per seat / month" highlighted highlightLabel="Best value" features={["Shared inbox", "Unlimited history", { label: "Audit log", included: false }]} actions={<Button block variant="fill" color="primary">Start free trial</Button>} /></Example></Grid>
    </>
  ),
  carousel: () => (
    <>
      <States slug="carousel" min={420} more={{ "Without dots": { perView: 2, hideDots: true } }} />
      <Example title="Photos">
        <Carousel minItemWidth={240} loop aria-label="Photos">
          {photo("fjord", "A fjord between steep cliffs")}{photo("valley", "Granite cliffs over a pine forest")}{photo("strawberries", "Rows of ripe strawberries")}{photo("pug", "A pug wrapped in a blanket")}
        </Carousel>
      </Example>
    </>
  ),
  marquee: () => (
    <>
      <States slug="marquee" min={420} more={{ Fast: { speed: 140 } }} />
      <Example title="Customer quotes">
        <Marquee speed={30} aria-label="Quotes">
          {[["Radia Perlman", "Set up in one afternoon."], ["Tim Berners-Lee", "My team stopped asking for reports."], ["Barbara Liskov", "The only dashboard I open."], ["Dennis Ritchie", "Small and does what it says."]].map(([name, quote]) => (
            <Card key={name} size="sm" style={{ width: 260 }}><TextPair leading={<Avatar name={name} />} title={name} description={quote} /></Card>
          ))}
        </Marquee>
      </Example>
    </>
  ),
  "app-shell": () => (
    <>
      <States slug="app-shell" min={2000} skip={["Inset contacts"]} more={{ "Without a nav": { nav: false } }} />
      <States slug="app-shell" min={2000} scroll={720} skip more={{ "Inset contacts": { inset: true, content: "contacts" } }} />
    </>
  ),
  navbar: () => (
    <div className="stack">
      <States slug="navbar" min={2000} more={{ "Without actions": { actions: false } }} />
      <Example title="App header"><Navbar aria-label="Shop admin" brand={<><Icon name="coffee" /> Roastery</>} actions={<><Button size="sm" variant="ghost" icon="bell" aria-label="Notifications" /><Avatar name="Ada Lovelace" size="sm" /></>}>{["Orders", "Products", "Customers", "Reports", "Settings"].map((p, i) => <NavbarLink key={p} href="#navbar" current={i === 1}>{p}</NavbarLink>)}</Navbar></Example>
    </div>
  ),
  "side-nav": () => (
    <Grid min={300}>
      <Example title="Everything"><Mail /></Example>
      <Example title="Rail that opens on hover"><SmallNav defaultCollapsed expandOnHover /></Example>
      <Example title="Plain, no border"><SmallNav border={false} collapsible={false} /></Example>
    </Grid>
  ),
  split: () => <States slug="split" scroll min={2000} more={{ Default: { remember: false } }} skip />,
  board: () => <States slug="board" min={2000} more={{ "With a filter, cards stay put": { header: true, draggable: false, collapsible: false } }} />,
  "title-bar": () => (
    <>
      <States slug="title-bar" scroll={480} min={560} more={{ "Windows controls": { trafficLights: false, windowControls: true }, "Title only": { actions: false } }} />
      <Example title="With a menu" scroll={480}><TitleBar title="Untitled" leading={<MenuBar aria-label="Window" menus={appMenus} />} trailing={<Button size="sm" variant="fill" color="primary">Share</Button>} /></Example>
    </>
  ),
  "status-bar": () => (
    <>
      <States slug="status-bar" scroll min={420} more={{ "No problems": { problems: false } }} />
      <Example title="Every color" scroll><StatusBar trailing={<StatusBarItem icon="clock">Saved 2 min ago</StatusBarItem>}><StatusBarItem icon="wifi" color="success">Online</StatusBarItem><StatusBarItem icon="refresh" color="primary" onClick={() => {}}>3 updates</StatusBarItem><StatusBarItem icon="alertTriangle" color="warning">4 warnings</StatusBarItem><StatusBarItem icon="xCircle" color="danger">1 error</StatusBarItem></StatusBar></Example>
    </>
  ),
  panes: () => <States slug="panes" scroll skip min={2000} more={{ Nested: { remember: false }, "One row": { remember: false, nested: false } }} />,
  inspector: () => <States slug="inspector" min={280} />,
};

function SmallNav(props: Pick<SideNavProps, "collapsible" | "defaultCollapsed" | "expandOnHover" | "border">) {
  return (
    <div style={{ height: 360, display: "flex" }}>
      <SideNav aria-label="Shop" collapsible header={<Text size="title">Roastery</Text>} {...props}>
        <List size="md"><ListItem icon="home" label="Overview" selected /><ListItem icon="package" label="Orders" trailing={<Badge>12</Badge>} /><ListItem icon="users" label="Customers" /><ListItem icon="settings" label="Settings" /></List>
      </SideNav>
    </div>
  );
}

/** The registry's full example: search, account switcher, sections, callout and footer. */
const Mail = () => <States slug="side-nav" />;
