"use client";

import { Fragment, type MouseEvent, type ReactNode } from "react";
import { cx } from "./cx";
import type { AttachmentData } from "./Attachment";
import { AttachmentList } from "./AttachmentList";
import { Button } from "./Button";
import { Citations, type CitationData } from "./Citation";
import { Feedback, type FeedbackValue } from "./Feedback";
import { useLabels, useProvidedLocale } from "./Locale";
import { MentionText } from "./MentionText";
import { ReactionPicker, Reactions, type ReactionData } from "./Reactions";
import { TaskList, type Task } from "./TaskList";
import type { IconType } from "./Icon";
import { Tooltip } from "./Tooltip";

export type MessageAction = { icon: IconType; label: string; onClick?: (e: MouseEvent<HTMLButtonElement>) => void };

export type MessageProps = {
  /** "outgoing" sits on the end side, "incoming" on the start side. */
  direction?: "incoming" | "outgoing";
  /** bubble: on a surface background; plain: text straight on the page. Defaults to bubble for outgoing, plain for incoming. */
  variant?: "bubble" | "plain";
  /** Shown beside the message, e.g. <Avatar size="sm" name="Ada" />. */
  avatar?: ReactNode;
  /** Sender name. */
  name?: ReactNode;
  /** top: above the content; bottom: in light text below it, next to the hover actions, always visible. */
  namePosition?: "top" | "bottom";
  /** Shown with the actions on hover or focus. */
  time?: Date;
  /** Buttons shown on hover or focus. */
  actions?: MessageAction[];
  /** Images and files shown in a row below the message. */
  attachments?: AttachmentData[];
  /** Sources referenced by <Cite> markers in the content, in reading order. */
  citations?: CitationData[];
  /** A task breakdown shown as a collapsed summary below the content. */
  tasks?: { title: string; items: Task[] };
  /** Emoji reactions shown below the content, on the message's side. */
  reactions?: ReactionData[];
  /** Toggles the current user's reaction; makes the chips clickable and adds an add-reaction button to the hover actions. */
  onReact?: (emoji: string) => void;
  /** Thumbs up or down given to this message; leave it out to let Feedback keep its own state. */
  feedback?: FeedbackValue;
  /** Adds thumbs up and down after the first hover action (usually Copy). */
  onFeedback?: (value: FeedbackValue) => void;
  /** Emojis in the add-reaction picker. */
  reactionEmojis?: string[];
  /** Mentions in text content that show as Tokens, exactly as written: "@Ada Lovelace", "/summarize". For Markdown content, pass them to Markdown. */
  mentions?: string[];
  /** Shows a typing indicator instead of the content, without time or actions. */
  typing?: boolean;
  /** Animate in, for messages that arrive after the list renders. */
  animate?: boolean;
  className?: string;
  children?: ReactNode;
};

// Fixed locale so server and client render the same text (avoids a hydration mismatch).
const formatTime = (d: Date, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { weekday: "long", hour: "numeric", minute: "2-digit" }).format(d);

/** One chat message: optional avatar and name, the content as a bubble or plain text, and hover time and actions. */
export function Message({ direction = "incoming", variant, avatar, name, namePosition = "top", time, actions = [], attachments, citations, tasks, reactions, onReact, feedback, onFeedback, reactionEmojis, mentions, typing, animate, className, children }: MessageProps) {
  const t = useLabels();
  const locale = useProvidedLocale();
  const style = variant ?? (direction === "outgoing" ? "bubble" : "plain");
  const nameBelow = name && namePosition === "bottom";
  const showMeta = !typing && (time || actions.length > 0 || onReact || onFeedback);
  // The meta row always takes its space when present; time and actions only show on hover or focus.
  const meta = (showMeta || nameBelow) && (
    <div className="message__meta">
      {nameBelow && <span className="message__meta-name">{name}</span>}
      {showMeta && time && <time className="message__time" dateTime={time.toISOString()}>{formatTime(time, locale)}</time>}
      {showMeta && (actions.length > 0 || onReact || onFeedback) && (
        <span className="message__actions">
          {onReact && <ReactionPicker onReact={onReact} emojis={reactionEmojis} reactions={reactions} />}
          {actions.map((a, i) => (
            <Fragment key={a.label}>
              <Tooltip content={a.label} side="bottom">
                <Button size="sm" variant="ghost" icon={a.icon} aria-label={a.label} onClick={a.onClick} className="message__action" />
              </Tooltip>
              {i === 0 && onFeedback && <Feedback size="xs" value={feedback} onValueChange={onFeedback} />}
            </Fragment>
          ))}
          {actions.length === 0 && onFeedback && <Feedback size="xs" value={feedback} onValueChange={onFeedback} />}
        </span>
      )}
    </div>
  );
  return (
    <div className={cx("message", `message--${direction}`, `message--${style}`, animate && "message--new", className)} {...(typing && { "aria-live": "polite" as const, "aria-label": t.typing })}>
      {avatar && <div className="message__avatar">{avatar}</div>}
      <div className="message__body">
        {name && !nameBelow && <div className="message__name">{name}</div>}
        {typing ? (
          <div className="message__bubble message__typing">
            <span className="message__typing-dot" />
            <span className="message__typing-dot" />
            <span className="message__typing-dot" />
          </div>
        ) : (
          children && <div className="message__bubble">{typeof children === "string" ? <MentionText text={children} mentions={mentions} /> : children}</div>
        )}
        {tasks && <TaskList title={tasks.title} tasks={tasks.items} className="message__tasks" />}
        {attachments && attachments.length > 0 && (
          <AttachmentList attachments={attachments} size="sm" className="message__attachments" />
        )}
        {!typing && reactions && <Reactions reactions={reactions} onReact={onReact} picker={false} size="sm" className="message__reactions" />}
        {/* With citations the meta shares a row with the citations toggle, and the list expands below. */}
        {citations && citations.length > 0 ? <Citations items={citations} className="message__citations" trailing={meta || undefined} /> : meta}
      </div>
    </div>
  );
}
