"use client";

import { useState } from "react";
import {
  Avatar, Badge, Button, Card, Checkbox, Collapsible, CollapsibleGroup, ContextMenu, DataList, Dropdown, Field, Input, Kbd, List, ListDivider,
  ListHeading, ListItem, ListSection, ListText, MenuBar, Pagination, Reveal, Segmented, SubMenu, Switch, TabPanel, Tabs, Text, TitleBar, Tree,
} from "@/components";
import { appMenus } from "./sample";
import { Example, Grid, States, type Examples } from "./lib";

const menuItems = <><ListItem label="Rename" icon="edit" /><ListItem label="Duplicate" icon="copy" /><ListItem label="Delete" icon="trash" danger /></>;

function TabsExamples() {
  const [tab, setTab] = useState("activity");
  return (
    <div className="stack">
      <Example title="Full width" scroll>
        <Tabs
          block
          items={[
            { value: "all", label: "All", trailing: <Badge>24</Badge> },
            { value: "open", label: "Open", icon: "check", trailing: <Badge color="primary">3</Badge> },
            { value: "archived", label: "Archived" },
            { value: "disabled", label: "Disabled", disabled: true },
          ]}
        />
      </Example>
      <Example title="With counts and icons" scroll>
        <Tabs
          items={[
            { value: "overview", label: "Overview" },
            { value: "members", label: "Members", trailing: <Badge>8</Badge> },
            { value: "billing", label: "Billing" },
            { value: "settings", label: "Settings", icon: "settings" },
          ]}
        />
      </Example>
      <Example title="Trailing search and button, and an add button" scroll>
        <Tabs
          items={[{ value: "a", label: "Overview" }, { value: "b", label: "Activity" }, { value: "c", label: "Settings", icon: "settings" }]}
          trailing={
            <>
              <Input size="sm" icon="search" placeholder="Search…" />
              <Button size="sm" variant="fill" color="primary" icon="plus">New</Button>
            </>
          }
        >
          <Button size="sm" variant="ghost" icon="plus" aria-label="Add tab" />
        </Tabs>
      </Example>
      <Grid min={320}>
        <Example title="With panels">
          <Tabs id="ks-tabs" aria-label="Customer" value={tab} onChange={setTab} items={[{ value: "activity", label: "Activity" }, { value: "invoices", label: "Invoices" }, { value: "notes", label: "Notes" }]} />
          <TabPanel tabsId="ks-tabs" value={tab} style={{ paddingTop: "var(--space-4)" }}>
            <Text tone="muted">{{ activity: "Upgraded to Pro on March 2.", invoices: "3 paid invoices, none open.", notes: "Prefers email over calls." }[tab]}</Text>
          </TabPanel>
        </Example>
        <Example title="Small and large">
          <div className="stack">
            {(["sm", "lg"] as const).map((size) => <Tabs key={size} size={size} aria-label={`Period, ${size}`} items={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />)}
          </div>
        </Example>
      </Grid>
    </div>
  );
}

function PagesUnderAList() {
  const [page, setPage] = useState(2);
  const invoices = Array.from({ length: 24 }, (_, i) => i + 1).slice((page - 1) * 4, page * 4);
  return (
    <Card title="Invoices" footer={<Pagination variant="compact" page={page} onPageChange={setPage} total={24} pageSize={4} />}>
      <List bleed>{invoices.map((n) => <ListItem key={n} icon="receipt" label={`INV-${1000 + n}`} trailing={`$${(n * 37) % 400 + 20}.00`} />)}</List>
    </Card>
  );
}

export const navigation: Examples = {
  tabs: TabsExamples,
  segmented: () => (
    <div className="stack">
      <div className="row">
        <Segmented items={[{ value: "list", label: "List" }, { value: "board", label: "Board" }, { value: "calendar", label: "Calendar" }]} />
        <Segmented
          size="sm"
          items={[
            { value: "sun", icon: "sun", title: "Light" },
            { value: "moon", icon: "moon", title: "Dark" },
          ]}
        />
        <Segmented
          size="lg"
          items={[
            { value: "week", label: "Week" },
            { value: "month", label: "Month", trailing: <Badge color="success" dot>New</Badge> },
          ]}
        />
      </div>
      <Segmented block aria-label="Role" items={[{ value: "viewer", label: "Viewer" }, { value: "editor", label: "Editor" }, { value: "admin", label: "Admin" }]} />
      <Grid>
        <Example title="Every size"><div className="stack stack--tight">{(["xs", "sm", "md", "lg"] as const).map((size) => <Segmented key={size} size={size} aria-label={`Range, ${size}`} items={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }, { value: "90", label: "90 days" }]} />)}</div></Example>
        <Example title="Icons, one disabled"><Segmented aria-label="View" items={[{ value: "list", icon: "list", label: "List" }, { value: "grid", icon: "layoutGrid", label: "Grid" }, { value: "map", icon: "map", label: "Map", disabled: true }]} /></Example>
      </Grid>
    </div>
  ),
  list: () => (
    <>
      <Grid>
        <List bordered>
          <ListSection title="Workspace">
            <ListItem icon="user" label="Profile" trailing={<Kbd keys={["⌘", "P"]} />} />
            <ListItem icon="settings" label="Settings" description="Preferences, billing and team" selected />
            <ListItem icon="copy" label="Duplicate" trailing={<Kbd keys={["⌘", "D"]} />} />
          </ListSection>
          <ListSection title="Danger zone">
            <ListItem icon="trash" label="Delete workspace" danger />
          </ListSection>
        </List>
        <List bordered>
          <ListHeading>Pages</ListHeading>
          <ListItem icon="file" label="Handbook" collapsible>
            <ListItem label="Benefits" />
            <ListItem label="Time off" selected />
          </ListItem>
          <ListItem icon="file" label="Engineering" collapsible>
            <ListItem label="On-call" />
            <ListItem label="Runbooks" collapsible defaultExpanded={false}>
              <ListItem label="Database failover" />
              <ListItem label="Rolling back" />
            </ListItem>
          </ListItem>
          <ListDivider />
          <ListItem icon="plus" label="New page" color="primary" />
        </List>
      </Grid>
      <Grid>
        <Example title="With avatars and badges">
          <List bordered>
            <ListItem icon="user" label="Alice" trailing={<Badge color="success" dot>Online</Badge>} />
            <ListItem icon="user" label="Bob" description="Away for 2 hours" trailing={<Badge color="warning" dot>Away</Badge>} />
            <ListItem icon="settings" label="Integrations" trailing={<Badge color="primary">4</Badge>} />
          </List>
        </Example>
        <Example title="People, medium size">
          <List size="md" bordered>
            {["Ada Lovelace", "Grace Hopper", "Alan Turing"].map((n, i) => <ListItem key={n} leading={<Avatar name={n} size="sm" />} label={n} description={["Owner", "Editor", "Viewer"][i]} selected={i === 1} trailingIcon="chevronRight" />)}
          </List>
        </Example>
        <Example title="Collapsible sections, large">
          <List size="lg" bordered>
            <ListSection title="Favorites" collapsible><ListItem icon="star" label="Launch plan" /><ListItem icon="star" label="Q3 report" /></ListSection>
            <ListSection title="Shared" collapsible trailing="2"><ListItem icon="users" label="Team notes" /><ListItem icon="users" label="Hiring" disabled /></ListSection>
          </List>
        </Example>
        <Example title="Note between items">
          <List bordered><ListSection title="Signed in as"><ListText>ada@example.com</ListText></ListSection><ListSection><ListItem icon="settings" label="Account settings" /><ListItem icon="logOut" label="Log out" danger /></ListSection></List>
        </Example>
      </Grid>
    </>
  ),
  dropdown: () => (
    <>
      <div className="row">
        <Dropdown label="Actions">
          <ListItem icon="copy" label="Duplicate" trailing={<Kbd keys={["⌘", "D"]} />} />
          <ListItem icon="settings" label="Settings" />
          <ListDivider />
          <ListItem icon="trash" label="Delete" danger />
        </Dropdown>
        <Dropdown label="Primary" variant="fill" color="primary" icon="plus">
          <ListItem label="New file" description="Start from scratch" />
          <ListItem label="From template" description="Pick a starting point" />
        </Dropdown>
        <Dropdown label="Nested">
          <ListItem icon="copy" label="Duplicate" />
          <SubMenu icon="arrowRight" label="Move to">
            <ListItem label="Inbox" />
            <ListItem label="Archive" />
            <SubMenu label="Projects">
              <ListItem label="Brew guides" />
              <ListItem label="Roasting" />
              <ListItem label="Sensory lab" />
            </SubMenu>
          </SubMenu>
          <SubMenu icon="user" label="Share with">
            <ListItem label="Ada Lovelace" />
            <ListItem label="Grace Hopper" />
            <ListDivider />
            <ListItem label="Everyone" />
          </SubMenu>
          <ListDivider />
          <ListItem icon="trash" label="Delete" danger />
        </Dropdown>
        <Dropdown icon="settings" triggerLabel="More" hideChevron align="right">
          <ListSection title="Account">
            <ListItem icon="user" label="Profile" />
            <ListItem icon="settings" label="Preferences" />
          </ListSection>
          <ListSection>
            <ListItem label="Sign out" />
          </ListSection>
        </Dropdown>
      </div>
      <States slug="dropdown" skip={["Default", "Nested menu"]} min={180} />
      <Grid min={180}>
        <Example title="Opens upwards"><Dropdown label="Export" side="top" icon="download"><ListItem label="CSV" /><ListItem label="PDF" /></Dropdown></Example>
        <Example title="Opens on hover"><Dropdown label="Products" variant="ghost" openOnHover>{menuItems}</Dropdown></Example>
        <Example title="Your own trigger"><Dropdown trigger={(t) => <Button {...t} variant="ghost" leading={<Avatar name="Ada Lovelace" size="xs" />} trailingIcon="chevronsUpDown">Acme Inc.</Button>}><ListItem label="Acme Inc." selected /><ListItem label="Globex" /></Dropdown></Example>
        <Example title="Larger items"><Dropdown label="Move to" menuSize="lg"><ListItem icon="inbox" label="Inbox" /><ListItem icon="archive" label="Archive" /></Dropdown></Example>
      </Grid>
    </>
  ),
  "context-menu": () => (
    <Grid min={320}>
      <ContextMenu
        menu={
          <>
            <ListSection title="File">
              <ListItem icon="copy" label="Duplicate" trailing={<Kbd keys={["⌘", "D"]} />} />
              <ListItem icon="edit" label="Rename" trailing={<Kbd keys={["↵"]} />} />
            </ListSection>
            <ListSection>
              <ListItem icon="trash" label="Delete" danger trailing={<Kbd keys={["⌫"]} />} />
            </ListSection>
          </>
        }
      >
        <Card variant="surface" title="Right-click this card" description="The menu opens at the pointer and flips to stay on screen. Try it near the edges." />
      </ContextMenu>
      <div className="stack">
        <div className="row">
          {["Ada Lovelace", "Grace Hopper", "Alan Turing"].map((name) => (
            <ContextMenu
              key={name}
              menu={(close) => (
                <>
                  <ListHeading>{name}</ListHeading>
                  <ListItem icon="user" label="View profile" />
                  <ListItem icon="arrowRight" label="Message" />
                  <ListDivider />
                  <ListItem label="Close menu" onClick={close} />
                </>
              )}
            >
              <Avatar name={name} presence="online" />
            </ContextMenu>
          ))}
          <Text size="sm" tone="subtle">Right-click an avatar. The email column in the table also has one.</Text>
        </div>
      </div>
    </Grid>
  ),
  collapsible: () => (
    <Grid min={340}>
      <Collapsible title="Inline collapsible" description="Click the row to expand" icon="settings">
        <Text tone="muted" relaxed>
          Content slides open below the trigger row. The trigger is the built-in button with a
          text pair and chevron.
        </Text>
      </Collapsible>
      <Collapsible variant="panel" title="Panel collapsible" description="The whole header is the target" defaultOpen>
        <div className="stack stack--tight">
          <Text tone="muted" relaxed>Details live inside the bordered panel and expand in place.</Text>
          <div className="row">
            <Badge color="success" dot>Healthy</Badge>
            <Badge>3 checks</Badge>
          </div>
        </div>
      </Collapsible>
      <Collapsible
        trigger={({ open, triggerProps }) => (
          <div className="row">
            <Button variant="outline" icon="chevronDown" {...triggerProps}>
              {open ? "Hide" : "Show"} advanced options
            </Button>
            <Badge>Custom trigger</Badge>
          </div>
        )}
      >
        <div className="stack" style={{ paddingTop: "var(--space-3)" }}>
          <Field label="Timeout">
            <Input append="ms" mono defaultValue="3000" />
          </Field>
        </div>
      </Collapsible>
      <Collapsible title="Shipping" description="Arrives Thursday" icon="truck" defaultOpen><DataList size="sm" items={[{ label: "Carrier", value: "DHL Express" }, { label: "Tracking", value: "JD0146 0000 4512" }]} /></Collapsible>
      <RevealExample />
    </Grid>
  ),
  "collapsible-group": () => (
    <Grid min={340}>
      <Example title="List" note="one open at a time">
        <CollapsibleGroup defaultValue="billing">
          <Collapsible value="account" title="Account" description="Name, email and password">
            <Text tone="muted" relaxed>Only one section of the group can be open. Opening another closes this one.</Text>
          </Collapsible>
          <Collapsible value="billing" title="Billing" description="Plan, invoices and payment method">
            <div className="row"><Badge color="primary">Pro</Badge><Badge>Renews Oct 1</Badge></div>
          </Collapsible>
          <Collapsible value="notifications" title="Notifications" description="Email and push preferences">
            <div className="stack stack--tight">
              <Checkbox label="Product updates" defaultChecked />
              <Checkbox label="Weekly digest" />
            </div>
          </Collapsible>
        </CollapsibleGroup>
      </Example>
      <Example title="Stack of panels" note="one always open">
        <CollapsibleGroup layout="stack" defaultValue="email" allowNone={false}>
          <Collapsible value="email" variant="panel" title="Email" description="ada@example.com">
            <Checkbox label="Send a copy of every receipt" defaultChecked />
          </Collapsible>
          <Collapsible value="slack" variant="panel" title="Slack" description="Not connected">
            <Button size="sm" icon="plug">Connect Slack</Button>
          </Collapsible>
        </CollapsibleGroup>
      </Example>
    </Grid>
  ),
  tree: () => (
    <>
      <States slug="tree" more={{ "No selection": { selection: false } }} />
      <Grid>
        <Example title="Folders with counts">
          <Card size="sm">
            <Tree aria-label="Mailboxes" defaultExpanded={["work"]} defaultSelected="clients" items={[
              { id: "inbox", label: "Inbox", icon: "inbox", trailing: <Badge color="primary">4</Badge> },
              { id: "work", label: "Work", icon: "folder", children: [{ id: "clients", label: "Clients", icon: "folder", trailing: "12" }, { id: "hiring", label: "Hiring", icon: "folder", trailing: "3" }] },
              { id: "old", label: "Imported (read only)", icon: "lock", disabled: true },
            ]} />
          </Card>
        </Example>
      </Grid>
    </>
  ),
  breadcrumbs: () => <States slug="breadcrumbs" min={340} more={{ "No icon": { icons: false, count: 4 } }} />,
  pagination: () => (
    <>
      <States slug="pagination" scroll min={420} more={{ "Medium, more siblings": { size: "md", siblings: 2, total: 2000 }, "One page": { total: 12 } }} />
      <Grid><Example title="Under a list"><PagesUnderAList /></Example></Grid>
    </>
  ),
  "document-tabs": () => <States slug="document-tabs" min={2000} />,
  "menu-bar": () => (
    <Grid min={420}>
      <Example title="In a TitleBar" scroll={480}><TitleBar leading={<MenuBar aria-label="Application" menus={appMenus} />} title="Quarterly report" /></Example>
      <Example title="On its own"><Card size="sm"><MenuBar aria-label="Editor" menus={appMenus.slice(0, 3)} /></Card></Example>
    </Grid>
  ),
};

/** Reveal is the animation inside Collapsible, for a toggle of your own. */
function RevealExample() {
  const [gift, setGift] = useState(false);
  return (
    <Card>
      <Switch label="This is a gift" checked={gift} onChange={(e) => setGift(e.target.checked)} />
      <Reveal open={gift}><div style={{ paddingTop: "var(--space-3)" }}><Field label="Gift message"><Input placeholder="Happy birthday!" /></Field></div></Reveal>
    </Card>
  );
}
