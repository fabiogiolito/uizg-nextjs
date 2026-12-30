"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx";
import type { AttachmentData } from "./Attachment";
import { Button } from "./Button";
import { Composer, type ComposerMention } from "./Composer";
import { Divider } from "./Divider";
import type { FeedbackValue } from "./Feedback";
import type { Labels } from "./labels";
import { useLabels, useProvidedLocale } from "./Locale";
import { Textarea } from "./Textarea";
import { Message, type MessageAction, type MessageProps } from "./Message";

export type ChatAction = MessageAction;

/** A Message's options (avatar, name, variant, time, attachments, citations, tasks…) plus an id and its content. */
export type ChatMessage = Omit<MessageProps, "children" | "typing" | "animate" | "className" | "direction" | "onReact" | "onFeedback"> & {
  id: string;
  direction: "incoming" | "outgoing";
  content: ReactNode;
  /** @deprecated Use name. */
  author?: string;
  /** Hover actions. Defaults to copy, plus edit for outgoing and retry for incoming. */
  actions?: ChatAction[];
};

/** Your own UI as its own row between messages: a task list, a tool call, a system note, a card. */
export type ChatRow = {
  id: string;
  row: ReactNode;
  /** Places the row in a day for dateTitles. */
  time?: Date;
};

export type ChatProps = {
  /** Messages, and rows of your own UI in between. */
  messages: (ChatMessage | ChatRow)[];
  /** Shows a typing indicator after the last message. */
  typing?: boolean;
  /** Renders a composer; called on submit with the text, any draft attachments and the mentions picked in the text ("@Ada Lovelace"). Store those in the message's mentions to show them as Tokens. */
  onSend?: (text: string, attachments: AttachmentData[], mentions: string[]) => void;
  /** Draft attachments shown in the composer. */
  draftAttachments?: AttachmentData[];
  onRemoveDraftAttachment?: (id: string) => void;
  /** Files dropped onto the composer. */
  onFiles?: (files: File[]) => void;
  /** Suggestion menus in the composer, e.g. people on "@" and commands on "/". */
  mentions?: ComposerMention[];
  placeholder?: string;
  /** Max height of the scrolling message area. Any CSS length. */
  maxHeight?: string | number;
  /** Fill the container's height; the message list takes the remaining space and scrolls. */
  grow?: boolean;
  /** Called for the default copy action. */
  onCopy?: (message: ChatMessage) => void;
  /** Edit opens the message inline; called with the new text on save. Update the message's content in messages. */
  onEdit?: (message: ChatMessage, text: string) => void;
  onRetry?: (message: ChatMessage) => void;
  /** Toggles the current user's reaction on a message; makes reactions clickable and adds an add-reaction button to the hover actions. Update the message's reactions in messages. */
  onReact?: (message: ChatMessage, emoji: string) => void;
  /** Adds thumbs up and down next to Copy on incoming messages. Store the value in the message's feedback to keep it. */
  onFeedback?: (message: ChatMessage, value: FeedbackValue) => void;
  /** Composer "+" button. */
  onAttach?: () => void;
  /** Composer microphone button, which starts voice-to-text input. */
  onDictate?: () => void;
  /** @deprecated Use onDictate. */
  onRecord?: () => void;
  /** Content shown between the messages and the composer, e.g. a Questionnaire. */
  panel?: ReactNode;
  /** Consecutive messages from the same sender show the name and avatar once. On by default. */
  groupMessages?: boolean;
  /** A date title (Today, Yesterday, a weekday, or a full date) between messages whenever the day of their time changes. */
  dateTitles?: boolean;
  /** For every message: no copy, edit or retry actions (the add-reaction button stays while onReact is set; see hideReactions). */
  hideActions?: boolean;
  /** For every message: no time. */
  hideTime?: boolean;
  /** For every message: no names. */
  hideNames?: boolean;
  /** For every message: no avatars. */
  hideAvatars?: boolean;
  /** For every message: no reactions or add-reaction button. */
  hideReactions?: boolean;
  /** Default for every message; a message's own value wins. */
  namePosition?: MessageProps["namePosition"];
  /** Default for every message; a message's own value wins. */
  variant?: MessageProps["variant"];
  className?: string;
};

// Who sent a message, for grouping: its direction plus its name when the name is text.
const senderOf = (m: ChatMessage | ChatRow | undefined) => {
  if (!m || "row" in m) return `row|${m?.id}`;
  const name = m.name ?? m.author;
  return `${m.direction}|${typeof name === "string" ? name : name ? m.id : ""}`;
};

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
// Fixed locale so server and client render the same text, as in Message's time.
const formatDay = (d: Date, t: Labels, locale = "en-US") => {
  const days = Math.round((startOfDay(new Date()).getTime() - startOfDay(d).getTime()) / 86_400_000);
  if (days === 0) return t.today;
  if (days === 1) return t.yesterday;
  if (days > 1 && days < 7) return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(d);
  return new Intl.DateTimeFormat(locale, { month: "long", day: "numeric", year: "numeric" }).format(d);
};

export function Chat({ messages, typing, onSend, placeholder, maxHeight, onCopy, onEdit, onRetry, onReact, onFeedback, onAttach, onDictate, onRecord, panel, groupMessages = true, hideActions, hideTime, hideNames, hideAvatars, hideReactions, dateTitles, namePosition, variant, draftAttachments, onRemoveDraftAttachment, onFiles, mentions, className, grow }: ChatProps) {
  const t = useLabels();
  const locale = useProvidedLocale();
  const listRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  // Messages present at mount don't animate; only later arrivals do.
  const [initialIds] = useState(() => new Set(messages.map((m) => m.id)));
  // The message being edited inline, and its draft text.
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, typing]);

  const submit = (picked: string[]) => {
    onSend?.(draft.trim(), draftAttachments ?? [], picked);
    setDraft("");
  };

  // Rendered text of a message, so JSX content copies and edits as plain text too.
  const textOf = (el: Element) => (el.closest(".message")?.querySelector<HTMLElement>(".message__bubble")?.innerText ?? "").trim();

  const saveEdit = (m: ChatMessage) => {
    if (editing && editing.text.trim()) onEdit?.(m, editing.text.trim());
    setEditing(null);
  };

  // The date title before each message that starts a new day, if any; grouping restarts after one.
  const dayTitles = messages.map(({ time }, i) => {
    if (!dateTitles || !time) return undefined;
    // ponytail: slices back per message, O(n²); fine for chat-sized lists, track the last day in a loop if lists get huge.
    const prev = messages.slice(0, i).findLast((m) => m.time)?.time;
    return prev && startOfDay(prev).getTime() === startOfDay(time).getTime() ? undefined : formatDay(time, t, locale);
  });

  const actionsFor = (m: ChatMessage): ChatAction[] =>
    m.actions ?? [
      { icon: "copy", label: t.copy, onClick: (e) => (onCopy ? onCopy(m) : navigator.clipboard.writeText(textOf(e.currentTarget))) },
      m.direction === "outgoing"
        ? { icon: "edit", label: t.edit, onClick: (e) => setEditing({ id: m.id, text: typeof m.content === "string" ? m.content : textOf(e.currentTarget) }) }
        : { icon: "refresh", label: t.retry, onClick: () => onRetry?.(m) },
    ];

  return (
    <div className={cx("chat", grow && "chat--grow", className)}>
      <div ref={listRef} className="chat__messages" style={maxHeight !== undefined ? { maxHeight } : undefined}>
        {messages.map((item, i) => {
          if ("row" in item) {
            const row = <div key={item.id} className="chat__row">{item.row}</div>;
            return dayTitles[i] ? <Fragment key={item.id}><Divider spacing="sm" className="chat__date">{dayTitles[i]}</Divider>{row}</Fragment> : row;
          }
          const { id, content, author, name: ownName, avatar: ownAvatar, time, reactions, ...rest } = item;
          const m = { ...rest, time: hideTime ? undefined : time, reactions: hideReactions ? undefined : reactions, namePosition: rest.namePosition ?? namePosition, variant: rest.variant ?? variant };
          // Consecutive messages from the same sender form a group: the name shows once (first, or last when
          // it sits below), and the avatar once (same message), with its space kept so the group stays aligned.
          const name = hideNames ? undefined : (ownName ?? author);
          const below = m.namePosition === "bottom";
          const isFirst = !groupMessages || i === 0 || !!dayTitles[i] || senderOf(messages[i - 1]) !== senderOf(messages[i]);
          const isLast = !groupMessages || i === messages.length - 1 || !!dayTitles[i + 1] || senderOf(messages[i + 1]) !== senderOf(messages[i]);
          const lead = below ? isLast : isFirst;
          const avatar = !hideAvatars && ownAvatar && (lead ? ownAvatar : <span className="message__avatar-space">{ownAvatar}</span>);
          const self = { id, content, name, ...m };
          const message = editing?.id === id ? (
            <Message key={id} {...m} avatar={avatar} name={lead ? name : undefined} variant="plain" actions={[]} attachments={undefined} citations={undefined} tasks={undefined} reactions={undefined} className="message--editing">
              <form className="message__edit" onSubmit={(e) => { e.preventDefault(); saveEdit({ id, content, ...m }); }}>
                <Textarea
                  autoFocus
                  aria-label={t.editMessage}
                  value={editing.text}
                  onChange={(e) => setEditing({ id, text: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setEditing(null);
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); saveEdit({ id, content, ...m }); }
                  }}
                />
                <div className="message__edit-actions">
                  <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>{t.cancel}</Button>
                  <Button size="sm" variant="fill" color="primary" type="submit" disabled={!editing.text.trim()}>{t.save}</Button>
                </div>
              </form>
            </Message>
          ) : (
            <Message key={id} {...m} avatar={avatar} name={lead ? name : undefined} actions={hideActions ? [] : actionsFor(self)} onReact={onReact && !hideReactions ? (emoji) => onReact(self, emoji) : undefined} onFeedback={onFeedback && !hideActions && m.direction === "incoming" ? (value) => onFeedback(self, value) : undefined} animate={!initialIds.has(id)}>
              {content}
            </Message>
          );
          return dayTitles[i] ? (
            <Fragment key={id}>
              <Divider spacing="sm" className="chat__date">{dayTitles[i]}</Divider>
              {message}
            </Fragment>
          ) : message;
        })}
        {typing && <Message typing animate />}
      </div>
      {panel && <div className="chat__panel">{panel}</div>}
      {onSend && (
        <Composer
          value={draft}
          onChange={setDraft}
          onSubmit={submit}
          placeholder={placeholder ?? t.messagePlaceholder}
          className="chat__composer"
          attachments={draftAttachments}
          onRemoveAttachment={onRemoveDraftAttachment}
          onFiles={onFiles}
          mentions={mentions}
          allowEmpty
          onAttach={onAttach ?? (() => {})}
          onDictate={onDictate ?? onRecord ?? (() => {})}
        />
      )}
    </div>
  );
}
