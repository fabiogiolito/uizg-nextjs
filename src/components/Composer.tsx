"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode, type Ref, type RefObject, type SyntheticEvent, type UIEvent } from "react";
import { cx } from "./cx";
import type { AttachmentData } from "./Attachment";
import { AttachmentList } from "./AttachmentList";
import { comboboxProps, SuggestionMenu } from "./Autocomplete";
import { Button } from "./Button";
import { DropZone } from "./DropZone";
import type { IconType } from "./Icon";
import { Toolbar, ToolbarGroup } from "./Toolbar";
import { Tooltip } from "./Tooltip";
import { useAnchoredMenu, useSuggestions, type Option } from "./useSuggestions";

export type ComposerMention = {
  /** Typed at the start of a word to open the menu: "@", "/", "#"… */
  trigger: "@" | "/" | (string & {});
  /** A list filtered by label, or a function that returns the matches for what's typed after the trigger. */
  items: Option[] | ((query: string) => Promise<Option[]> | Option[]);
  /** Called after the item's label is inserted, so a command can run, and replace or clear the value. */
  onSelect?: (item: Option) => void;
};

export type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  /** Called on submit click or Enter (Shift+Enter inserts a line break). */
  onSubmit: () => void;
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
export function Composer({ value, onChange, onSubmit, placeholder, leading, onAttach, onDictate, onRecord, tools, actions, attachments, onRemoveAttachment, onReorderAttachments, onRetryAttachment, onFiles, accept, allowEmpty, submitLabel = "Send", submitIcon = "arrowUp", submitIconPosition = "leading", expanded, focus, mentions, ariaLabel = "Message", className }: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (focus) ref.current?.focus();
  }, [focus]);

  const dictate = onDictate ?? onRecord;
  const hasAttachments = !!attachments?.length;
  const canSubmit = !!value.trim() || (allowEmpty && hasAttachments);
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (canSubmit) onSubmit();
  };
  const mention = useMentions(mentions, value, onChange, ref);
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
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            mention.sync(e.target, true);
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label={ariaLabel}
          rows={1}
          {...mention.inputProps}
        />
        {mention.menu}
      </div>
      {hasAttachments && (
        <AttachmentList attachments={attachments!} size="sm" layout="scroll" onRemove={onRemoveAttachment} onReorder={onReorderAttachments} onRetry={onRetryAttachment} className="composer__attachments" />
      )}
      {/* Toolbar buttons keep focus on the textarea (Safari does not focus clicked buttons), so the box stays open. */}
      <div className="composer__toolbar" onMouseDown={(e) => e.preventDefault()}>
        <Toolbar variant="ghost" block aria-label="Composer tools">
          {(onAttach || dictate || tools) && (
            <ToolbarGroup>
              {onAttach && (
                <Tooltip content="Attach" side="top">
                  <Button variant="ghost" size="sm" icon="plus" aria-label="Attach" onClick={onAttach} />
                </Tooltip>
              )}
              {dictate && (
                <Tooltip content="Dictate" side="top">
                  <Button variant="ghost" size="sm" icon="mic" aria-label="Dictate" onClick={dictate} />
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
              {submitLabel}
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

/** The word before the caret when it starts with one of the triggers. */
function mentionAt(el: HTMLTextAreaElement, mentions: ComposerMention[]) {
  if (el.selectionStart !== el.selectionEnd) return;
  const word = /\S*$/.exec(el.value.slice(0, el.selectionStart))![0];
  const trigger = mentions.find((m) => word.startsWith(m.trigger))?.trigger;
  if (trigger === undefined) return;
  return { trigger, start: el.selectionStart - word.length, query: word.slice(trigger.length) };
}

/** The suggestion menu of a Composer: which trigger is being typed, its keys, and the menu anchored to it. */
function useMentions(mentions: ComposerMention[] | undefined, value: string, onChange: (value: string) => void, inputRef: RefObject<HTMLTextAreaElement | null>) {
  const [{ trigger, start }, setTyping] = useState({ trigger: "", start: 0 });
  const items = mentions?.find((m) => m.trigger === trigger)?.items;
  // Read through a ref, so an inline items function doesn't restart the debounce on every render.
  const itemsRef = useRef(items);
  useEffect(() => { itemsRef.current = items; });
  const load = useCallback(async (query: string) => (typeof itemsRef.current === "function" ? itemsRef.current(query) : []), []);
  const s = useSuggestions({ options: Array.isArray(items) ? items : undefined, loadOptions: typeof items === "function" ? load : undefined, openOnFocus: true, minQuery: 0 }, trigger);
  // The value can also change from outside (cleared on submit), which leaves nothing to complete. No matches: no menu.
  const open = !!mentions && s.shouldShow && (s.loading || s.count > 0) && value.startsWith(trigger + s.query, start);

  const listId = useId();
  const mirrorRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  // Start of the word whose menu was closed with Escape: it stays closed while that word is typed.
  const dismissed = useRef<number | null>(null);
  const caret = useRef<number | null>(null);

  // Lay the mirror over the textarea before the menu measures its anchor.
  useLayoutEffect(() => {
    const el = inputRef.current;
    const mirror = mirrorRef.current;
    if (!open || !el || !mirror) return;
    Object.assign(mirror.style, { left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${el.clientWidth}px`, height: `${el.clientHeight}px` });
    mirror.scrollTop = el.scrollTop;
  });
  // A controlled textarea moves its caret to the end when the value is replaced; put it after the inserted label.
  useLayoutEffect(() => {
    if (caret.current === null) return;
    inputRef.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [value, inputRef]);
  const { menuRef, anchorStyle, menuStyle } = useAnchoredMenu(open, anchorRef);

  /** Follows the caret. Typing opens the menu; moving the caret only updates or closes it. */
  const sync = (el: HTMLTextAreaElement, typed: boolean) => {
    if (!mentions) return;
    const at = mentionAt(el, mentions);
    if (!at) {
      dismissed.current = null;
      s.setOpen(false);
      return;
    }
    if (dismissed.current === at.start || (!typed && !s.open)) return;
    if (!s.open || at.trigger !== trigger || at.query !== s.query) s.setQuery(at.query);
    setTyping({ trigger: at.trigger, start: at.start });
    s.setOpen(true);
  };

  const pick = (o: Option) => {
    if (o.disabled) return;
    const text = trigger + o.label;
    const after = value.slice(start + trigger.length + s.query.length);
    onChange(`${value.slice(0, start)}${text}${/^\s/.test(after) ? "" : " "}${after}`);
    caret.current = start + text.length + 1;
    s.setOpen(false);
    mentions?.find((m) => m.trigger === trigger)?.onSelect?.(o);
  };

  /** Returns true when the key was for the menu. */
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!open || e.nativeEvent.isComposing || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return false;
    if (e.key === "ArrowDown") s.move(1);
    else if (e.key === "ArrowUp") s.move(-1);
    else if (e.key === "Escape") {
      dismissed.current = start;
      s.setOpen(false);
    } else if (e.key === "Enter" || (e.key === "Tab" && s.count > 0)) {
      // Enter while results load waits for them instead of sending a half-typed name.
      if (s.count > 0) pick(s.results[s.active]);
    } else return false;
    e.preventDefault();
    return true;
  };

  // role and aria-expanded aren't allowed on a textarea, which stays a multi-line textbox.
  const { role: _role, "aria-expanded": _expanded, ...aria } = comboboxProps(listId, open, s.active, s.count);
  void _role; void _expanded;

  return {
    sync,
    onKeyDown,
    inputProps: mentions && {
      ...aria,
      "aria-haspopup": "listbox" as const,
      onSelect: (e: SyntheticEvent<HTMLTextAreaElement>) => sync(e.currentTarget, false),
      onBlur: () => s.setOpen(false),
      onScroll: (e: UIEvent<HTMLTextAreaElement>) => { if (mirrorRef.current) mirrorRef.current.scrollTop = e.currentTarget.scrollTop; },
    },
    menu: open && (
      <>
        <div ref={mirrorRef} className="composer__input composer__mirror" aria-hidden>
          {value.slice(0, start)}
          <span ref={anchorRef} style={anchorStyle}>{trigger}</span>
          {value.slice(start + trigger.length)}
        </div>
        <div ref={menuRef} popover="manual" className="dropdown__menu autocomplete__menu composer__menu" style={menuStyle}>
          <SuggestionMenu id={listId} results={s.results} active={s.active} loading={s.loading} canCreate={false} query={s.query} onPick={pick} onHover={s.setActive} />
        </div>
      </>
    ),
  };
}
