"use client";

import { useRef, useState } from "react";
import {
  ActionBar, AttachmentList, Avatar, Badge, Button, Checkbox, Dropdown, EmptyState, HoverCard, InfiniteScroll, Input, List, ListItem, ListSection, MailCompose, Markdown, RelativeTime,
  Segmented, Select, SideNav, Split, Text, TextPair, ToggleButton, Token, Tooltip, toast, type AttachmentData,
} from "@/components";
import { mailTemplate, mailVariables, toAttachments } from "@/docs/demos";
import { ago, people, personOptions } from "./data";
import css from "./sample-screens.module.css";

type Mail = { id: string; from: string; subject: string; body: string; minutes: number; unread?: boolean; label?: "Customers" | "Billing" | "Team"; files?: AttachmentData[] };
const labelColor = { Customers: "primary", Billing: "warning", Team: "success" } as const;
const start: Mail[] = [
  { id: "1", from: "Priya Raman", subject: "Before we renew: two questions", minutes: 12, unread: true, label: "Customers", files: [{ id: "f1", type: "file", name: "current-contract.pdf", size: "310 KB" }, { id: "f2", type: "image", name: "clinic-front.jpg", url: "/images/valley.jpg", size: "1.1 MB" }],
    body: "Hi Ada,\n\nWe are happy with the last year and want to **renew**. Two things first:\n\n1. Can we go from 20 to 35 seats without a new contract?\n2. Is the price list from March still right?\n\nI attached what we signed last time. An answer by Friday would help, as our budget closes then." },
  { id: "2", from: "Grace Hopper", subject: "Cupping notes from Tuesday", minutes: 48, unread: true, label: "Team", body: "The washed Ethiopian won again. Notes:\n\n- *Bright*, strawberry and lime\n- Best at `94 °C`\n- Holds up in milk, which surprised everyone" },
  { id: "3", from: "Tomás Reyes", subject: "Demo on Thursday?", minutes: 95, unread: true, label: "Customers", body: "Could we do the demo on Thursday at 10:00 instead? Three more people from the quarry want to join." },
  { id: "4", from: "Accounts", subject: "Invoice 2041 is paid", minutes: 180, label: "Billing", body: "Invoice **2041** for Vela Marine was paid in full today. Nothing for you to do." },
  { id: "5", from: "Alan Turing", subject: "Offsite: pick a cabin", minutes: 60 * 5, label: "Team", body: "Two cabins left. The one by the fjord has better light, the one in the valley has better beds." },
  { id: "6", from: "Hana Kim", subject: "Samples arrived", minutes: 60 * 9, label: "Customers", body: "All twelve bags are here and none of them broke. Thank you!" },
  { id: "7", from: "Ingrid Solberg", subject: "Signed and returned", minutes: 60 * 27, label: "Customers", body: "The signed agreement is on its way. Looking forward to it." },
  { id: "8", from: "Katherine Johnson", subject: "Forecast for next quarter", minutes: 60 * 30, label: "Team", body: "The forecast is ready to read. Coastal is up, Metro is flat." },
  { id: "9", from: "Marcus Webb", subject: "Re: Pricing for 12 shops", minutes: 60 * 50, label: "Customers", body: "That works for us. Who should I send the shop list to?" },
  { id: "10", from: "Accounts", subject: "Your March statement", minutes: 60 * 74, label: "Billing", body: "Your statement for March is ready." },
  { id: "11", from: "Margaret Hamilton", subject: "New hire starts Monday", minutes: 60 * 98, label: "Team", body: "Please say hello when you see them at the roaster." },
  { id: "12", from: "Lena Fischer", subject: "Dining car coffee", minutes: 60 * 120, label: "Customers", body: "We serve about 900 cups a day. What would you suggest?" },
  { id: "13", from: "Radia Perlman", subject: "Network upgrade on Sunday", minutes: 60 * 146, label: "Team", body: "The shop will be offline from 6:00 to 7:00." },
  { id: "14", from: "Hana Kim", subject: "Menu for the spring tasting", minutes: 60 * 170, label: "Customers", body: "Here is a first version of the menu." },
];

export function Mail() {
  const [mails, setMails] = useState(start);
  const [folder, setFolder] = useState("Inbox");
  const [show, setShow] = useState("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>("1");
  const [checked, setChecked] = useState<string[]>([]);
  const [body, setBody] = useState(mailTemplate);
  const [files, setFiles] = useState<AttachmentData[]>([{ id: "prices", type: "file", name: "price-list.pdf", size: "240 KB" }, { id: "photo", type: "image", name: "spring-harvest.jpg", url: "/images/strawberries.jpg", size: "1.2 MB" }]);
  const [more, setMore] = useState(true);
  const picker = useRef<HTMLInputElement>(null);

  const label = folder in labelColor ? folder : null;
  const listed = mails.filter((m) => (show === "all" || m.unread) && (!label || m.label === label) && (folder === "Inbox" || label) && `${m.from} ${m.subject}`.toLowerCase().includes(search.toLowerCase()));
  const mail = mails.find((m) => m.id === openId);
  const unread = mails.filter((m) => m.unread).length;
  const open = (id: string) => { setOpenId(id); setMails((all) => all.map((m) => (m.id === id ? { ...m, unread: false } : m))); };
  const drop = (id: string, said: string) => { setMails((all) => all.filter((m) => m.id !== id)); setOpenId(null); toast(said); };
  const addFiles = (added: File[]) => setFiles((f) => [...f, ...toAttachments(added)]);
  const loadOlder = () => new Promise<void>((done) => setTimeout(() => { setMails((all) => [...all, ...start.slice(6, 12).map((m) => ({ ...m, id: `old-${m.id}`, minutes: m.minutes + 60 * 24 * 14 }))]); setMore(false); done(); }, 600));

  const item = (icon: "inbox" | "send" | "fileText" | "archive" | "trash", name: string, count?: number) => <ListItem icon={icon} label={name} trailing={count ? <Badge>{count}</Badge> : undefined} selected={folder === name} onClick={() => setFolder(name)} />;
  return (
    <div className={css.columns}>
      <SideNav aria-label="Postbox" defaultWidth={210} header={<><Text as="p" size="lg" weight="bold">Postbox</Text><Button block icon="penLine" variant="fill" color="primary" onClick={() => toast("New message")}>New message</Button></>} footer={<Button variant="ghost" block leading={<Avatar name={people[0]} size="sm" presence="online" />}>{people[0]}</Button>}>
        <List>
          <ListSection>{item("inbox", "Inbox", unread)}{item("send", "Sent")}{item("fileText", "Drafts", 2)}{item("archive", "Archive")}{item("trash", "Trash")}</ListSection>
          <ListSection title="Labels">{Object.entries(labelColor).map(([name, color]) => <ListItem key={name} leading={<span style={{ width: 8, height: 8, marginInline: 3, borderRadius: "50%", background: `var(--color-${color})` }} />} label={name} selected={folder === name} onClick={() => setFolder(name)} />)}</ListSection>
        </List>
      </SideNav>
      <div className={css.fill}>
        <Split
          defaultSize={66}
          maxWidth={760}
          pane={mail ? (
            <div className={css.column}>
              <div className={css.bar}>
                <ActionBar
                  size="sm"
                  className="grow"
                  actions={[
                    { key: "archive", label: "Archive", icon: "archive", variant: "ghost", onClick: () => drop(mail.id, "Archived") },
                    { key: "snooze", label: "Snooze", icon: "clock", variant: "ghost", items: <><ListItem label="This evening" onClick={() => toast("Back this evening")} /><ListItem label="Tomorrow" onClick={() => toast("Back tomorrow")} /></> },
                    { key: "forward", label: "Forward", icon: "forward", variant: "ghost", onClick: () => toast("Forwarding") },
                    { key: "unread", label: "Mark as unread", icon: "mail", overflow: "always", onClick: () => setMails((all) => all.map((m) => (m.id === mail.id ? { ...m, unread: true } : m))) },
                    { key: "delete", label: "Delete", icon: "trash", danger: true, overflow: "always", onClick: () => drop(mail.id, "Deleted") },
                  ]}
                />
                <ToggleButton size="sm" variant="ghost" icon="star" aria-label="Star" />
                <Button size="sm" variant="ghost" icon="x" aria-label="Close" onClick={() => setOpenId(null)} />
              </div>
              <div className={`${css.scroll} ${css.pad} stack`} style={{ gap: "var(--space-3)" }}>
                <div className="row"><Text as="h3" size="title" className="grow">{mail.subject}</Text>{mail.label && <Badge variant="flat" color={labelColor[mail.label]}>{mail.label}</Badge>}</div>
                <div className="row">
                  <div className="grow">
                    <HoverCard side="bottom" align="start" content={<div className="stack stack--tight"><TextPair leading={<Avatar name={mail.from} />} title={mail.from} description="Customer since 2023" /><Button size="sm" block icon="calendar">Book a call</Button></div>}>
                      <TextPair leading={<Avatar name={mail.from} />} title={mail.from} description="to me and 1 other" />
                    </HoverCard>
                  </div>
                  <Text as="span" size="sm" tone="muted"><RelativeTime date={ago(mail.minutes)} /></Text>
                </div>
                <Markdown>{mail.body}</Markdown>
                {mail.files && <AttachmentList attachments={mail.files} size="sm" onClick={(a) => toast(`Opened ${a.name}`)} />}
                <input ref={picker} type="file" multiple hidden aria-label="Files to attach" onChange={(e) => { addFiles([...(e.target.files ?? [])]); e.target.value = ""; }} />
                <MailCompose
                  key={mail.id}
                  className={css.reply}
                  from={<Select size="sm" look="button" aria-label="From" options={[{ value: "work", label: "Ada Lovelace <ada@roastery.com>" }, { value: "sales", label: "Roastery Sales <sales@roastery.com>" }]} />}
                  defaultTo={[{ value: mail.from, label: mail.from, icon: <Avatar name={mail.from} size="xs" /> }]}
                  recipients={personOptions}
                  defaultSubject={`Re: ${mail.subject}`}
                  body={body}
                  onBodyChange={setBody}
                  bodyMaxHeight={240}
                  variables={mailVariables}
                  attachments={files}
                  onRemoveAttachment={(id) => setFiles((f) => f.filter((x) => x.id !== id))}
                  onReorderAttachments={(ids) => setFiles((f) => ids.map((id) => f.find((x) => x.id === id)!))}
                  onAttach={() => picker.current?.click()}
                  onFiles={addFiles}
                  actions={<><Button variant="fill" color="primary" icon="send" onClick={() => toast({ title: "Sent", color: "success" })}>Send</Button><Button icon="clock" onClick={() => toast("Scheduled for 9:00")}>Schedule</Button></>}
                />
              </div>
            </div>
          ) : null}
        >
          <div className={css.column}>
            <div className={css.bar}>
              <Checkbox aria-label="Select all" checked={!!listed.length && checked.length === listed.length} indeterminate={checked.length > 0 && checked.length < listed.length} onChange={(e) => setChecked(e.target.checked ? listed.map((m) => m.id) : [])} />
              <Input size="sm" icon="search" placeholder={`Search ${folder.toLowerCase()}`} aria-label="Search mail" value={search} onChange={(e) => setSearch(e.target.value)} />
              <Tooltip content="Refresh"><Button size="sm" variant="ghost" icon="refresh" aria-label="Refresh" onClick={() => toast("Up to date")} /></Tooltip>
              <Dropdown size="sm" variant="ghost" icon="more" hideChevron align="right" triggerLabel="More"><ListItem icon="checkCheck" label="Mark all as read" onClick={() => setMails((all) => all.map((m) => ({ ...m, unread: false })))} /></Dropdown>
            </div>
            <div className={css.scroll} style={{ padding: "var(--space-3)" }}>
              <div className="stack stack--tight">
                <Segmented size="sm" block aria-label="Show" value={show} onChange={setShow} items={[{ value: "all", label: "All" }, { value: "unread", label: "Unread", trailing: <Badge>{unread}</Badge> }]} />
                {checked.length > 0 && <Token label={`${checked.length} selected`} onRemove={() => setChecked([])} />}
                {listed.length ? (
                  <InfiniteScroll hasMore={more} onLoadMore={loadOlder} end="That is everything">
                    <List size="md">
                      {listed.map((m) => (
                        <ListItem
                          key={m.id}
                          leading={<Avatar name={m.from} />}
                          label={m.from}
                          description={m.subject}
                          trailing={<span className="row" style={{ flexWrap: "nowrap" }}>{m.unread && <span role="img" aria-label="Unread" style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--color-primary)" }} />}<Text as="span" size="sm" tone="muted"><RelativeTime date={ago(m.minutes)} compact hideTooltip /></Text></span>}
                          selected={m.id === openId}
                          onClick={() => open(m.id)}
                        />
                      ))}
                    </List>
                  </InfiniteScroll>
                ) : <EmptyState size="sm" icon="inbox" title="Nothing here" description="Messages show up as they arrive." />}
              </div>
            </div>
          </div>
        </Split>
      </div>
    </div>
  );
}
