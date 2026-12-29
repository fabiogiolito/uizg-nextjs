"use client";

import { useState } from "react";
import {
  AudioPlayer, Avatar, AvatarGroup, Badge, Banner, Blockquote, Button, Chat, Cite, ContextMenu, Dropdown, EmojiInput, Input, List, ListItem, ListSection, Markdown, MemberList, Questionnaire, SideNav, TabPanel, Tabs,
  TaskList, Text, TextPair, ToggleButton, AttachmentList, Tooltip, toast, type ChatMessage, type ChatRow, type Member, type Question,
} from "@/components";
import { demoRoles, mentionPeople, toAttachments, toggleReaction } from "@/docs/demos";
import { at, people } from "./data";
import css from "./sample-screens.module.css";

const [ada, grace, alan, katherine, margaret] = people;
const firstMessages = (): (ChatMessage | ChatRow)[] => [
  { id: "1", direction: "incoming", name: grace, time: at(-1, 16.2), content: <Markdown mentions={["@Ada Lovelace"]}>{"The **spring roast** passed the cupping. @Ada Lovelace the final profile:\n\n- First crack at `8:40`\n- Drop at `10:15`, 208 °C\n- Rest *five days* before we ship"}</Markdown>, reactions: [{ emoji: "🎉", count: 4, reacted: true, users: ["You", alan, katherine, margaret] }, { emoji: "☕", count: 2, users: [alan, margaret] }] },
  { id: "2", direction: "outgoing", name: "You", time: at(-1, 16.4), content: "Lovely. I will book the photographer for the bags." },
  { id: "3", direction: "incoming", name: alan, time: at(0, 9.1), content: "Morning! Photos of the farm are in.", attachments: [{ id: "a", type: "image", name: "strawberries.jpg", url: "/images/strawberries.jpg" }, { id: "b", type: "image", name: "valley.jpg", url: "/images/valley.jpg" }, { id: "c", type: "file", name: "shot-list.pdf", size: "88 KB" }], reactions: [{ emoji: "😍", count: 3, users: [grace, katherine, margaret] }] },
  { id: "4", direction: "incoming", name: katherine, time: at(0, 9.3), content: <AudioPlayer src="/media/sample-audio.mp3" size="sm" label="Voice message from Katherine" /> },
  { id: "5", direction: "outgoing", name: "You", time: at(0, 9.4), content: "@Grace Hopper can you check the label copy before noon?", mentions: ["@Grace Hopper"] },
  { id: "6", direction: "incoming", name: "Roast assistant", time: at(0, 9.45), content: <>Here is what is left before the launch. Bags need five days of rest <Cite title="Resting after roast" />, so Friday is the last day to roast.</>, citations: [{ title: "Resting after roast", source: "handbook" }] },
  { id: "7", time: at(0, 9.45), row: <TaskList title="Launch the spring roast" tasks={[{ id: "t1", label: "Approve the roast profile", status: "done" }, { id: "t2", label: "Check the label copy", status: "active" }, { id: "t3", label: "Print 400 bags", status: "pending" }]} /> },
];
const poll: Question[] = [{ id: "day", prompt: "When should the tasting be?", options: ["Wednesday", "Thursday", "Friday"], allowOther: true }];
const members: Member[] = people.map((name, i) => ({ id: name, name, email: `${name.split(" ")[0].toLowerCase()}@roastery.com`, role: i === 0 ? "owner" : i < 3 ? "admin" : "member" }));

export function TeamChat() {
  const [channel, setChannel] = useState("spring-roast");
  const [messages, setMessages] = useState(firstMessages);
  const [draftFiles, setDraftFiles] = useState<NonNullable<ChatMessage["attachments"]>>([]);
  const [asking, setAsking] = useState(true);
  const [typing, setTyping] = useState(false);
  const [team, setTeam] = useState(members);
  const [side, setSide] = useState("members");
  const [panel, setPanel] = useState(true);
  const [pinned, setPinned] = useState(true);

  const say = (content: string, more: Partial<ChatMessage> = {}) => setMessages((all) => [...all, { id: `m${all.length + 1}`, direction: "outgoing", name: "You", time: new Date(), content, ...more }]);
  const send = (text: string, attachments: ChatMessage["attachments"], mentions: string[]) => {
    say(text, { attachments, mentions });
    setDraftFiles([]);
    setTyping(true);
    setTimeout(() => { setTyping(false); setMessages((all) => [...all, { id: `r${all.length}`, direction: "incoming", name: grace, time: new Date(), content: "On it!" }]); }, 1400);
  };
  const room = (name: string, count?: number) => (
    <ContextMenu menu={<><ListItem icon="checkCheck" label="Mark as read" onClick={() => toast(`#${name} is read`)} /><ListItem icon="bellOff" label="Mute channel" onClick={() => toast(`#${name} muted`)} /></>}>
      <ListItem icon="hash" label={name} trailing={count ? <Badge variant="fill" color="primary">{count}</Badge> : undefined} selected={channel === name} onClick={() => setChannel(name)} />
    </ContextMenu>
  );
  return (
    <div className={css.columns}>
      <SideNav
        aria-label="Huddle"
        defaultWidth={232}
        resizable
        header={<><Dropdown trigger={(props) => <Button {...props} variant="ghost" block leading={<Avatar name="Huddle" emoji="☕" shape="square" size="sm" />} trailingIcon="chevronsUpDown">Roastery</Button>}><ListItem label="Roastery" selected /><ListItem label="Book club" /><ListItem icon="plus" label="Add a workspace" /></Dropdown><Input size="sm" icon="search" placeholder="Jump to…" aria-label="Jump to a channel" /></>}
        footer={<div className="row" style={{ flexWrap: "nowrap" }}><EmojiInput name="Your status" size="sm" defaultValue="🍓" /><TextPair size="sm" title={ada} description="Tasting until 11:00" /></div>}
      >
        <List>
          <ListSection title="Channels" collapsible>{room("general")}{room("spring-roast")}{room("shop-floor", 3)}{room("random")}{room("support", 1)}</ListSection>
          <ListSection title="Direct messages" collapsible>
            {people.slice(1, 5).map((name, i) => <ListItem key={name} leading={<Avatar name={name} size="xs" presence={(["online", "online", "away", "offline"] as const)[i]} />} label={name} selected={channel === name} onClick={() => setChannel(name)} />)}
            <ListItem leading={<AvatarGroup variant="stack" size="xs">{[grace, alan, margaret].map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>} label="Grace, Alan, Margaret" onClick={() => setChannel("Grace, Alan, Margaret")} selected={channel === "Grace, Alan, Margaret"} />
          </ListSection>
        </List>
      </SideNav>
      <div className={`${css.column} ${css.fill}`}>
        <div className={css.bar}>
          <TextPair title={people.includes(channel) || channel.includes(",") ? channel : `# ${channel}`} description="Everything about the April launch" className="grow" />
          <AvatarGroup size="sm" max={4}>{people.map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>
          <Tooltip content="Start a call"><Button size="sm" variant="ghost" icon="phone" aria-label="Start a call" onClick={() => toast("Calling…")} /></Tooltip>
          <ToggleButton size="sm" variant="ghost" icon="panelRight" aria-label="Details" pressed={panel} onPressedChange={setPanel} />
        </div>
        {pinned && <div style={{ padding: "var(--space-3) var(--space-4) 0" }}><Banner variant="flat" color="primary" icon="pin" title="Roasting closes on Friday at 16:00" onDismiss={() => setPinned(false)} /></div>}
        <div className={`${css.fill} ${css.pad}`}>
          <Chat
            grow
            dateTitles
            messages={messages.map((m) => ("row" in m ? m : { ...m, avatar: m.direction === "incoming" ? <Avatar size="sm" name={String(m.name)} icon={m.name === "Roast assistant" ? "sparkles" : undefined} /> : undefined }))}
            typing={typing}
            onSend={send}
            onEdit={(m, text) => setMessages((all) => all.map((x) => (x.id === m.id ? { ...x, content: text } : x)))}
            onReact={(m, emoji) => setMessages((all) => all.map((x) => (x.id === m.id && !("row" in x) ? { ...x, reactions: toggleReaction(x.reactions, emoji) } : x)))}
            mentions={[mentionPeople]}
            placeholder={`Message ${channel}`}
            draftAttachments={draftFiles}
            onRemoveDraftAttachment={(id) => setDraftFiles((f) => f.filter((x) => x.id !== id))}
            onAttach={() => setDraftFiles((f) => (f.length ? f : [{ id: "pug", type: "image", name: "shop-dog.jpg", url: "/images/pug.jpg" }]))}
            onFiles={(files) => setDraftFiles((f) => [...f, ...toAttachments(files)])}
            panel={asking && <Questionnaire questions={poll} submitLabel="Vote" onCancel={() => setAsking(false)} onSubmit={(a) => { setAsking(false); say(`${a.day ?? "Any day"} works for me.`); }} />}
          />
        </div>
      </div>
      {panel && (
        <div className={`${css.column} ${css.side}`} style={{ width: 384 }}>
          <div className={`${css.pad} ${css.scroll}`}>
            <div className="stack">
              <Tabs id="huddle" block aria-label="Channel details" value={side} onChange={setSide} items={[{ value: "members", label: "Members", trailing: <Badge>{team.length}</Badge> }, { value: "files", label: "Files" }, { value: "about", label: "About" }]} />
              <TabPanel tabsId="huddle" value={side}>
                {side === "members" && <MemberList members={team} roles={demoRoles} currentUserId={ada} teamName="Roastery" onRoleChange={(id, role) => setTeam((all) => all.map((m) => (m.id === id ? { ...m, role } : m)))} onRemove={(id) => setTeam((all) => all.filter((m) => m.id !== id))} />}
                {side === "files" && <AttachmentList attachments={[{ id: "1", type: "image", name: "strawberries.jpg", url: "/images/strawberries.jpg" }, { id: "2", type: "image", name: "valley.jpg", url: "/images/valley.jpg" }, { id: "3", type: "file", name: "shot-list.pdf", size: "88 KB" }, { id: "4", type: "file", name: "label-copy.md", size: "2 KB" }]} onClick={(a) => toast(`Opened ${a.name}`)} />}
                {side === "about" && <div className="stack"><Text relaxed>Plans, photos and deadlines for the spring roast.</Text><Blockquote cite={margaret}>If it is not written down in here, it did not happen.</Blockquote></div>}
              </TabPanel>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
