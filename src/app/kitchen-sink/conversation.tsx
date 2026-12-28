"use client";

import { useState } from "react";
import {
  Badge, Blockquote, Button, Card, Chat, Cite, Composer, Markdown, Questionnaire, ReactionPicker, TaskList, Text, Tilt, toast, type Answers,
  type AttachmentData, type ChatMessage, type Question,
} from "@/components";
import { Example, Grid, States, type Examples } from "./lib";

/** Turns dropped files into attachment data; images get an object URL for their thumbnail. */
const toAttachments = (files: File[]): AttachmentData[] =>
  files.map((f) => ({
    id: `${f.name}-${f.size}-${f.lastModified}`,
    type: f.type.startsWith("image/") ? "image" : "file",
    name: f.name,
    url: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined,
    size: f.size > 1024 * 1024 ? `${(f.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`,
  }));

const at = (h: number, m: number) => { const d = new Date(); d.setHours(h, m, 0, 0); return d; };
const initialChat: ChatMessage[] = [
  { id: "c1", direction: "outgoing", author: "You", time: at(9, 12), content: "Why does my pour-over taste sour even when the beans are fresh?" },
  { id: "c2", direction: "incoming", author: "Barista bot", time: at(9, 12), content: "Sour usually means under-extraction. The water is not pulling enough out of the grounds, so you get the bright acids without the sweetness that comes later." },
  {
    id: "c2b",
    direction: "incoming",
    author: "Barista bot",
    time: at(9, 12),
    content: (
      <>
        Most of the acids dissolve in the first part of the brew and the sugars follow
        <Cite title="Coffee extraction: how flavour develops over time" url="https://example.com/extraction" />, which is why a short or cool
        brew tastes sharp. Water around 93 to 96°C keeps extraction on track for light roasts
        <Cite title="SCA brewing standards" url="https://example.com/sca" />.
      </>
    ),
    citations: [
      { title: "Coffee extraction: how flavour develops over time", source: "baristahustle.com", url: "https://example.com/extraction" },
      { title: "SCA brewing standards", source: "sca.coffee", url: "https://example.com/sca" },
    ],
  },
  {
    id: "c2c",
    direction: "incoming",
    author: "Barista bot",
    time: at(9, 13),
    content: (
      <>
        As one roaster likes to put it:
        <Blockquote cite="Local roaster">Sour is the coffee asking for more time with the water.</Blockquote>
        So the fix is almost always more extraction, not different beans.
      </>
    ),
  },
  { id: "c3", direction: "outgoing", author: "You", time: at(9, 13), content: "So I should grind finer?" },
  { id: "c4", direction: "incoming", author: "Barista bot", time: at(9, 13), content: "That is the first thing to try. Finer grind, hotter water, or a slower pour all push extraction up. Change one at a time so you know what fixed it." },
  { id: "c5", direction: "outgoing", author: "You", time: at(9, 14), content: "One variable at a time. Got it. Here is my setup and the recipe I have been using.", attachments: [
    { id: "a1", type: "image", name: "setup.jpg", url: "https://picsum.photos/seed/coffee1/160" },
    { id: "a2", type: "image", name: "grinder.jpg", url: "https://picsum.photos/seed/coffee2/160" },
    { id: "a3", type: "file", name: "pour-over-recipe.pdf", size: "120 KB" },
  ] },
  { id: "c6", direction: "incoming", author: "Barista bot", time: at(9, 15), content: "Nice grinder. Your recipe uses 92°C water, try 96°C first. I put the adjusted version in a sheet.", attachments: [
    { id: "a4", type: "file", name: "recipe-v2.xlsx", size: "18 KB" },
    { id: "a5", type: "file", name: "extraction-notes.md", size: "3 KB" },
  ] },
  { id: "c7", direction: "outgoing", author: "You", time: at(9, 16), content: "Still sour after the hotter water." },
  {
    id: "c7b",
    direction: "incoming",
    author: "Barista bot",
    time: at(9, 16),
    content: "Here is the plan I am working through.",
    tasks: {
      title: "Fix the sour pour-over",
      items: [
        { id: "t1", label: "Check the grind setting", status: "done" },
        { id: "t2", label: "Raise water temperature to 96°C", status: "done" },
        { id: "t3", label: "Compare brew time against the recipe", status: "active" },
        { id: "t4", label: "Try a slower, pulsed pour", status: "pending" },
        { id: "t5", label: "Taste side by side with the old settings", status: "pending" },
      ],
    },
  },
  { id: "c8", direction: "incoming", author: "Barista bot", time: at(9, 16), content: "Let's try to figure out what the issue is. Answer a few quick questions below." },
];
const brewQuestions: Question[] = [
  { id: "brewer", prompt: "Which brewer are you using?", description: "The dripper or device you made this cup with.", options: ["V60", "Kalita Wave", "Chemex", "Aeropress"], allowOther: true },
  { id: "scale", prompt: "Are you weighing the coffee and water?", type: "boolean", allowOther: true },
  {
    id: "taste",
    prompt: "Which of these describes the cup best?",
    layout: "list",
    options: [
      "Sharp and sour from the first sip, with a thin body",
      "Sour at first but sweeter as it cools down",
      "Sour and also bitter or astringent at the finish",
      "Mostly flat, not much flavor either way",
    ],
    allowOther: true,
  },
  { id: "time", prompt: "How long does the brew take?", description: "From first pour to the last drip.", options: ["Under 2 min", "2 to 3 min", "3 to 4 min", "Over 4 min"], allowOther: true },
];
const replies = [
  "Good instinct. Keep notes on each brew so you can compare.",
  "If it turns bitter instead, you have gone too far. Back off a little.",
  "Fresh beans need a few days of rest after roasting, so that could be part of it too.",
];

function ChatExamples() {
  const [chat, setChat] = useState(initialChat);
  const [typing, setTyping] = useState(false);
  const [showQuestions, setShowQuestions] = useState(true);
  const [draftFiles, setDraftFiles] = useState<AttachmentData[]>([]);
  const sampleFiles: AttachmentData[] = [
    { id: "d1", type: "image", name: "cup.jpg", url: "https://picsum.photos/seed/cup/160" },
    { id: "d2", type: "file", name: "brew-log.csv", size: "4 KB" },
    { id: "d3", type: "image", name: "beans.jpg", url: "https://picsum.photos/seed/beans/160" },
  ];
  const addSampleFile = () => setDraftFiles((f) => (f.length < sampleFiles.length ? [...f, sampleFiles[f.length]] : f));
  const submitAnswers = (answers: Answers) => {
    setShowQuestions(false);
    const summary = brewQuestions.map((q) => `${typeof q.prompt === "string" ? q.prompt : q.id} ${answers[q.id] ?? "Skipped"}`).join("\n");
    sendChat(summary);
  };
  const sendChat = (text: string, attachments: AttachmentData[] = []) => {
    setChat((c) => [...c, { id: `c${Date.now()}`, direction: "outgoing", author: "You", time: new Date(), content: text || (attachments.length ? "" : text), attachments: attachments.length ? attachments : undefined }]);
    setDraftFiles([]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setChat((c) => [...c, { id: `r${Date.now()}`, direction: "incoming", author: "Barista bot", time: new Date(), content: replies[c.length % replies.length] }]);
    }, 1200);
  };
  return (
    <>
      <Example title="With an assistant" note="citations, tasks, attachments and a questionnaire">
        <Chat
          messages={chat}
          typing={typing}
          onSend={sendChat}
          maxHeight={420}
          placeholder="Ask the barista…"
          draftAttachments={draftFiles}
          onRemoveDraftAttachment={(id) => setDraftFiles((f) => f.filter((a) => a.id !== id))}
          onFiles={(files) => setDraftFiles((f) => [...f, ...toAttachments(files)])}
          onAttach={addSampleFile}
          panel={showQuestions && <Questionnaire questions={brewQuestions} onSubmit={submitAnswers} onCancel={() => setShowQuestions(false)} />}
        />
      </Example>
      <States slug="chat" min={420} skip more={{ "Avatars, groups and date titles": { avatars: true, groupMessages: true, dateTitles: true, namePosition: "top" }, "Typing, read only": { typing: true, composer: false, actions: false, reactions: false } }} />
    </>
  );
}

function ComposerExamples() {
  const sampleFiles: AttachmentData[] = [
    { id: "d1", type: "image", name: "cup.jpg", url: "https://picsum.photos/seed/cup/160" },
    { id: "d2", type: "file", name: "brew-log.csv", size: "4 KB" },
    { id: "d3", type: "image", name: "beans.jpg", url: "https://picsum.photos/seed/beans/160" },
  ];
  const [standaloneDraft, setStandaloneDraft] = useState("Here are the photos from this morning.");
  const [standaloneFiles, setStandaloneFiles] = useState<AttachmentData[]>(sampleFiles);
  return (
    <>
      <Example title="Attachments, tools and actions" scroll>
        <Composer
          value={standaloneDraft}
          onChange={setStandaloneDraft}
          onSubmit={() => { setStandaloneDraft(""); setStandaloneFiles([]); }}
          placeholder="Write a message…"
          attachments={standaloneFiles}
          onRemoveAttachment={(id) => setStandaloneFiles((f) => f.filter((a) => a.id !== id))}
          onFiles={(files) => setStandaloneFiles((f) => [...f, ...toAttachments(files)])}
          allowEmpty
          tools={
            <>
              <Button variant="ghost" size="sm" icon="plus" aria-label="Attach" onClick={() => setStandaloneFiles((f) => (f.length < sampleFiles.length ? [...f, sampleFiles[f.length]] : f))} />
              <Button variant="ghost" size="sm" icon="mic" aria-label="Dictate" />
            </>
          }
          actions={
            <>
              <Badge variant="ghost">Draft saved</Badge>
              <Button variant="ghost" size="sm" icon="calendar">Schedule</Button>
            </>
          }
        />
      </Example>
      <States slug="composer" min={360} more={{ Expanded: { expanded: true, submitLabel: "Post", placeholder: "Write an update…" }, "No tools": { tools: false } }} />
      <Grid min={360}><Example title="Uploads in progress"><UploadingComposer /></Example></Grid>
    </>
  );
}

function UploadingComposer() {
  const [text, setText] = useState("Here is the recording.");
  return <Composer value={text} onChange={setText} onSubmit={() => setText("")} submitIcon="arrowUp" attachments={[{ id: "1", type: "file", name: "interview.mp3", size: "18 MB", uploading: 40 }, { id: "2", type: "file", name: "notes.pdf", size: "1 MB", error: "Upload failed" }]} onRemoveAttachment={() => {}} onRetryAttachment={() => {}} onAttach={() => {}} onDictate={() => {}} />;
}

function TaskListExamples() {
  const [taskStage, setTaskStage] = useState(2);
  return (
    <>
      <div className="stack">
        <div className="row">
          {["Planning", "Not started", "Step 1", "Step 3", "Last step", "Complete"].map((label, i) => (
            <Button key={label} size="sm" variant={taskStage === i ? "fill" : "outline"} onClick={() => setTaskStage(i)}>{label}</Button>
          ))}
        </div>
        <TaskList
          title="Launch the marketing site"
          defaultOpen
          tasks={
            taskStage === 0
              ? []
              : ["Scaffold the project structure", "Build the component registry", "Implement entitlement gating", "Wire up Stripe checkout", "Polish the landing page"].map((label, i) => {
                  const activeIndex = [-1, -1, 0, 2, 4, 5][taskStage];
                  return { id: `s${i}`, label, status: i < activeIndex ? "done" : i === activeIndex ? "active" : "pending" };
                })
          }
        />
      </div>
      <States slug="task-list" min={320} more={{ "Almost done": { stage: "almost" }, Collapsed: { defaultOpen: false } }} />
    </>
  );
}

function ReactionExamples() {
  const [picked, setPicked] = useState("🎉");
  return (
    <>
      <States slug="reactions" min={260} skip more={{ "Quick pill": {}, "Pill and full picker": { pickerMode: "more" }, "Full picker": { pickerMode: "full" }, "Read only": { readOnly: true }, "No add button": { picker: false }, Small: { size: "sm" } }} />
      <Grid min={260}><Example title="ReactionPicker on its own"><div className="row"><ReactionPicker onReact={setPicked} mode="more" /><Text size="sm" tone="muted">Last picked: {picked}</Text></div></Example></Grid>
    </>
  );
}

export const conversation: Examples = {
  chat: ChatExamples,
  message: () => (
    <States slug="message" min={320} more={{ Outgoing: { direction: "outgoing", reactions: false }, "Plain, no avatar": { variant: "plain", avatar: false }, "Name below": { namePosition: "bottom", reactions: false }, Typing: { typing: true } }} />
  ),
  markdown: () => (
    <>
      <States slug="markdown" min={420} />
      <Grid min={320}><Example title="Small, with a mention"><Card size="sm"><Markdown size="sm" mentions={["@Grace Hopper"]}>{"@Grace Hopper the **invoice total** is off by a cent.\n\n- [x] Reproduced\n- [ ] Fix rounding in `total()`"}</Markdown></Card></Example></Grid>
    </>
  ),
  composer: ComposerExamples,
  "emoji-picker": () => <States slug="emoji-picker" min={320} more={{ "Grid only": { quick: false, search: false } }} />,
  feedback: () => <States slug="feedback" min={140} more={{ "Thumbs up": { defaultValue: "up" }, "Thumbs down": { defaultValue: "down" }, "Extra small": { size: "xs" }, Medium: { size: "md" }, Large: { size: "lg" } }} />,
  reactions: ReactionExamples,
  citations: () => <States slug="citations" min={360} more={{ Open: { defaultOpen: true } }} />,
  "task-list": TaskListExamples,
  questionnaire: () => (
    <Grid min={360}>
      <Example title="Choices, yes or no, list"><States slug="questionnaire" min={2000} /></Example>
      <Example title="Can be cancelled"><Questionnaire submitLabel="Finish" onCancel={() => toast("Skipped")} onSubmit={() => toast("Thanks!")} questions={[{ id: "size", prompt: "How big is your team?", options: ["Just me", "2 to 10", "11 to 50", "More"] }, { id: "goal", prompt: "What do you want to do first?", layout: "list", options: ["Import contacts", "Send a campaign", "Look around"], allowOther: true }]} /></Example>
    </Grid>
  ),
  "mail-compose": () => <States slug="mail-compose" min={420} />,
  tilt: () => (
    <>
      <States slug="tilt" min={300} more={{ Subtle: { intensity: 4 }, Strong: { intensity: 20 } }} />
      <Grid min={300}><Example title="A photo"><Tilt>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/valley.jpg" alt="Granite cliffs over a pine forest" style={{ display: "block", width: "100%", borderRadius: "var(--radius-lg)" }} />
      </Tilt></Example></Grid>
    </>
  ),
};
