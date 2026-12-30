"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { cx } from "./cx";
import type { AttachmentData } from "./Attachment";
import { AttachmentList } from "./AttachmentList";
import { Button } from "./Button";
import { DropZone } from "./DropZone";
import type { IconType } from "./Icon";
import { useLabels } from "./Locale";
import { Toolbar, ToolbarGroup } from "./Toolbar";
import { Tooltip } from "./Tooltip";
import { useMentions, type Mention } from "./useMentions";

/** One trigger and its items; the same for Composer, Chat and Textarea. */
export type ComposerMention = Mention;

export type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  /** Called on submit click or Enter (Shift+Enter inserts a line break), with the mentions picked in the text, e.g. ["@Ada Lovelace"]. */
  onSubmit: (mentions: string[]) => void;
  placeholder?: string;
  /** Element inline before the textarea, e.g. an AI sparkle icon. */
  leading?: ReactNode;
  /** Shows a "+" attach button at the bottom left. */
  onAttach?: () => void;
  /** Shows a microphone button at the bottom left that starts voice-to-text input. */
  onDictate?: () => void;
  /** @deprecated Use onDictate. */
  onRecord?: () => void;
  /** Extra buttons rendered at the bottom left, after attach and record. */
  tools?: ReactNode;
  /** Buttons rendered at the bottom right, before the submit button. */
  actions?: ReactNode;
  /** Files and images attached to the draft, shown as thumbnails above the toolbar. */
  attachments?: AttachmentData[];
  onRemoveAttachment?: (id: string) => void;
  /** Drag or Alt+Arrow to reorder the attachments; receives the ids in their new order. */
  onReorderAttachments?: (ids: string[]) => void;
  /** Retry button on attachments whose upload failed (those with error). */
  onRetryAttachment?: (id: string) => void;
  /** When set, the composer is a drop target and files dropped onto it are passed here. */
  onFiles?: (files: File[]) => void;
  /** Accepted file types for dropping. */
  accept?: string;
  /** Allow submitting with attachments but no text. */
  allowEmpty?: boolean;
  submitLabel?: string;
  submitIcon?: IconType;
  submitIconPosition?: "leading" | "trailing";
  /** Keep the box expanded even without focus or content. */
  expanded?: boolean;
  /** Focus the textarea when this turns true. */
  focus?: boolean;
  /** Suggestion menus that open at the caret, e.g. people on "@" and commands on "/". */
  mentions?: ComposerMention[];
  ariaLabel?: string;
  inputRef?: Ref<HTMLTextAreaElement>;
  className?: string;
};

/**
 * A growing textarea in a box with a toolbar. Collapsed to one line at rest; on focus or with
 * content it grows and shows the toolbar with the submit button at the bottom right.
 */
export function Composer({ value, onChange, onSubmit, placeholder, leading, onAttach, onDictate, onRecord, tools, actions, attachments, onRemoveAttachment, onReorderAttachments, onRetryAttachment, onFiles, accept, allowEmpty, submitLabel, submitIcon = "arrowUp", submitIconPosition = "leading", expanded, focus, mentions, ariaLabel, className }: ComposerProps) {
  const t = useLabels();
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (focus) ref.current?.focus();
  }, [focus]);

  const mention = useMentions(mentions, value, onChange, ref, "composer__input");
  const dictate = onDictate ?? onRecord;
  const hasAttachments = !!attachments?.length;
  const canSubmit = !!value.trim() || (allowEmpty && hasAttachments);
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (canSubmit) onSubmit(mention.picked);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (mention.onKeyDown(e)) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const form = (
    <form className={cx("composer", (value || expanded || hasAttachments) && "composer--active", className)} onSubmit={submit}>
      <div className="composer__field">
        {leading && <div className="composer__leading">{leading}</div>}
        <textarea
          ref={ref}
          className="composer__input"
          value={mention.shown}
          onChange={(e) => mention.change(e.target)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label={ariaLabel ?? t.message}
          rows={1}
          {...mention.inputProps}
        />
        {mention.mirror}
        {mention.menu}
      </div>
      {hasAttachments && (
        <AttachmentList attachments={attachments!} size="sm" layout="scroll" onRemove={onRemoveAttachment} onReorder={onReorderAttachments} onRetry={onRetryAttachment} className="composer__attachments" />
      )}
      {/* Toolbar buttons keep focus on the textarea (Safari does not focus clicked buttons), so the box stays open. */}
      <div className="composer__toolbar" onMouseDown={(e) => e.preventDefault()}>
        <Toolbar variant="ghost" block aria-label={t.composerTools}>
          {(onAttach || dictate || tools) && (
            <ToolbarGroup>
              {onAttach && (
                <Tooltip content={t.attach} side="top">
                  <Button variant="ghost" size="sm" icon="plus" aria-label={t.attach} onClick={onAttach} />
                </Tooltip>
              )}
              {dictate && (
                <Tooltip content={t.dictate} side="top">
                  <Button variant="ghost" size="sm" icon="mic" aria-label={t.dictate} onClick={dictate} />
                </Tooltip>
              )}
              {tools}
            </ToolbarGroup>
          )}
          <ToolbarGroup end>
            {actions}
            <Button
              type="submit"
              variant="fill"
              color="primary"
              size="sm"
              icon={submitIconPosition === "leading" ? submitIcon : undefined}
              trailingIcon={submitIconPosition === "trailing" ? submitIcon : undefined}
              disabled={!canSubmit}
            >
              {submitLabel === undefined ? t.send : submitLabel}
            </Button>
          </ToolbarGroup>
        </Toolbar>
      </div>
    </form>
  );

  if (!onFiles) return form;
  return (
    <DropZone onFiles={onFiles} accept={accept} className="composer__drop">
      {form}
    </DropZone>
  );
}
