"use client";

import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent, type RefObject, type SyntheticEvent, type UIEvent } from "react";
import { comboboxProps, SuggestionMenu } from "./Autocomplete";
import { cx } from "./cx";
import { deleteWhole, MENTION_PAD, mentionRanges, mentionsIn, padCaret, padMentions, padRanges, snapCaret, unpad, type Chip, type TextRange } from "./mentions";
import { useAnchoredMenu, useSuggestions, type Option } from "./useSuggestions";

export type Mention = {
  /** Typed at the start of a word to open the menu: "@", "/", "#"… */
  trigger: "@" | "/" | (string & {});
  /** A list filtered by label, or a function that returns the matches for what's typed after the trigger. */
  items: Option[] | ((query: string) => Promise<Option[]> | Option[]);
  /** Called after the item's label is inserted, so a command can run, and replace or clear the value. */
  onSelect?: (item: Option) => void;
  /** Picked items show as a token that is deleted and stepped over as one. On by default; false leaves plain text. */
  token?: boolean;
  /**
   * What the value stores for an item, with its own delimiters, e.g. (o) => `{{${o.value}}}`, while its token shows the label.
   * Wherever the value has it, it shows as a token, picked or not, so items has to be a list. The trigger also works inside a word.
   */
  toText?: (item: Option) => string;
};

/** The word before the caret when it starts with one of the triggers and isn't a picked mention already. */
function mentionAt(text: string, caret: number, mentions: Mention[], ranges: TextRange[]) {
  if (ranges.some((r) => r.end === caret)) return;
  const word = /\S*$/.exec(text.slice(0, caret))![0];
  for (const { trigger, toText } of mentions) {
    // What toText stores has its own delimiters, so it can start anywhere in a word, except inside another mention.
    const at = toText ? word.lastIndexOf(trigger) : word.startsWith(trigger) ? 0 : -1;
    const start = caret - word.length + at;
    if (at >= 0 && !(toText && ranges.some((r) => r.start <= start && r.end > start))) return { trigger, start, query: word.slice(at + trigger.length) };
  }
}

/** The items with their own stored form. A label two of them share gets its stored form added, so each can be told apart in the shown text. */
function chipsOf(mentions: Mention[] = []): Chip[] {
  const labels = new Map(mentions.flatMap(({ items, toText }) => (toText && Array.isArray(items) ? items.map((o) => [toText(o), o.label] as const) : [])));
  const all = [...labels.values()];
  return Array.from(labels, ([text, label]) => ({ text, label: all.filter((l) => l === label).length > 1 ? `${label} ${text}` : label }));
}

/**
 * Mentions in a textarea, shared by Composer and Textarea: the picked ones, kept whole while editing, and the suggestion menu for
 * the trigger being typed. The textarea shows `shown`, gets `inputProps`, and passes its changes to `change` and keys to `onKeyDown`.
 * `mirror` goes right after it, in a positioned element that isolates; `inputClass` gives the mirror the textarea's text styles.
 */
export function useMentions(mentions: Mention[] | undefined, value: string, onChange: (value: string) => void, inputRef: RefObject<HTMLTextAreaElement | null>, inputClass: string) {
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
  // Picked mentions as inserted ("@Ada Lovelace"). The value stays a plain string; wherever it has one of these, that is a token.
  const [picked, setPicked] = useState<string[]>([]);
  // Every mention picked so far, to recognize one that undo brings back.
  const known = useRef(new Set<string>());
  const chips = chipsOf(mentions);
  const ranges = mentionRanges(value, picked, chips);
  // The textarea shows each token with padding characters around it, which the value never has. `start` is an index in the
  // value; `tokens`, the selection and `caret` are in the shown text.
  const shown = padMentions(value, ranges);
  const tokens = padRanges(ranges);
  // Where the moving end of the selection was, and whether a key (not the pointer) moved it since.
  const focusAt = useRef(0);
  const byKey = useRef(false);
  const pressed = useRef(false);

  // Lay the mirror behind the textarea before the menu measures its anchor, and again whenever the textarea resizes.
  const mirrored = open || ranges.length > 0;
  useLayoutEffect(() => {
    const el = inputRef.current;
    const mirror = mirrorRef.current;
    if (!mirrored || !el || !mirror) return;
    const lay = () => {
      // Computed sizes keep their fractions, so both wrap at the same pixel; the border stands in for a scrollbar.
      const { width, height } = getComputedStyle(el);
      Object.assign(mirror.style, { width, height, borderInlineEndWidth: `${el.offsetWidth - el.clientWidth}px` });
      mirror.scrollTop = el.scrollTop;
    };
    lay();
    const observer = new ResizeObserver(lay);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mirrored, shown, inputRef]);
  // A controlled textarea moves its caret to the end when the value is replaced; put it after the inserted label.
  useLayoutEffect(() => {
    if (caret.current === null) return;
    inputRef.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [shown, inputRef]);
  const { menuRef, anchorStyle, menuStyle } = useAnchoredMenu(open, anchorRef);

  /** Follows the caret, given as an index in the value (none for a selection). Typing opens the menu; moving the caret only updates or closes it. */
  const sync = (text: string, position: number | undefined, inText: TextRange[], typed: boolean) => {
    if (!mentions) return;
    const at = position === undefined ? undefined : mentionAt(text, position, mentions, inText);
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

  /** Typing or deleting. A deletion that reaches into a mention takes all of it; any other edit to its text makes it plain again. */
  const change = (el: HTMLTextAreaElement) => {
    if (!mentions) return onChange(el.value);
    const whole = deleteWhole(shown, el.value, el.selectionStart, tokens);
    const text = whole?.value ?? el.value;
    const next = unpad(text, chips);
    const at = unpad(text.slice(0, whole?.caret ?? el.selectionStart), chips).length;
    const restored = [...known.current].filter((m) => text.includes(padMentions(m, [{ start: 0, end: m.length }])));
    const nextPicked = mentionsIn(next, [...picked, ...restored]);
    const nextRanges = mentionRanges(next, nextPicked, chips);
    onChange(next);
    setPicked(nextPicked);
    // Text that became or stopped being a token gains or loses its padding, which replaces what the textarea has.
    if (padMentions(next, nextRanges) !== el.value) caret.current = padCaret(nextRanges, at);
    if (whole) s.setOpen(false);
    else sync(next, at, nextRanges, true);
  };

  /** Keeps the caret and both ends of a selection out of mentions. */
  const snap = (el: HTMLTextAreaElement) => {
    const { selectionStart: from, selectionEnd: to, selectionDirection: direction } = el;
    const backward = direction === "backward";
    const previous = byKey.current ? focusAt.current : undefined;
    let [a, b] = [from, to];
    if (from === to) a = b = snapCaret(tokens, from, previous);
    else {
      // The end being moved by key steps over a mention; otherwise the selection grows to take it whole.
      const moving = (end: boolean) => previous !== undefined && end !== backward;
      a = moving(false) ? snapCaret(tokens, from, previous) : (tokens.find((r) => from > r.start && from < r.end)?.start ?? from);
      b = moving(true) ? snapCaret(tokens, to, previous) : (tokens.find((r) => to > r.start && to < r.end)?.end ?? to);
    }
    if (a !== from || b !== to) el.setSelectionRange(a, b, direction);
    focusAt.current = backward ? a : b;
  };

  // React's onSelect waits for keyup or mouseup, so a held arrow key or a touch handle would leave the caret inside a mention.
  useEffect(() => {
    if (!tokens.length) return;
    const onSelection = () => {
      const el = inputRef.current;
      if (el && el === document.activeElement && el.value === shown && !pressed.current) snap(el);
    };
    const release = () => { pressed.current = false; };
    document.addEventListener("selectionchange", onSelection);
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", release);
    return () => {
      document.removeEventListener("selectionchange", onSelection);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", release);
    };
  });

  const pick = (o: Option) => {
    if (o.disabled) return;
    const mention = mentions?.find((m) => m.trigger === trigger);
    const stored = mention?.toText?.(o);
    const text = stored ?? trigger + o.label;
    const after = value.slice(start + trigger.length + s.query.length);
    // A name is followed by a space; what toText stores may be followed by anything, like a comma.
    const space = stored === undefined && !/^\s/.test(after) ? " " : "";
    const next = value.slice(0, start) + text + space + after;
    onChange(next);
    const nextPicked = mentionsIn(next, mention?.token === false || stored !== undefined ? picked : [...picked, text]);
    setPicked(nextPicked);
    nextPicked.forEach((m) => known.current.add(m));
    caret.current = padCaret(mentionRanges(next, nextPicked, chips), start + text.length + (stored === undefined ? 1 : 0));
    s.setOpen(false);
    mention?.onSelect?.(o);
  };

  /** Copies the text as it is in the value, without the padding. */
  const copy = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const { value: text, selectionStart, selectionEnd } = e.currentTarget;
    const selected = text.slice(selectionStart, selectionEnd);
    if (!selected.includes(MENTION_PAD)) return;
    e.preventDefault();
    e.clipboardData.setData("text/plain", unpad(selected, chips));
    // Deprecated, but the only way to delete that keeps undo.
    if (e.type === "cut") document.execCommand("delete");
  };

  /** Returns true when the key was for the menu. */
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    byKey.current = true;
    const el = e.currentTarget;
    // Next to a mention, select it and let the browser delete it, which keeps undo. Other deletions go through change.
    if ((e.key === "Backspace" || e.key === "Delete") && !e.metaKey && !e.nativeEvent.isComposing && el.selectionStart === el.selectionEnd) {
      const r = tokens.find((x) => (e.key === "Backspace" ? x.end : x.start) === el.selectionStart);
      if (r) el.setSelectionRange(r.start, r.end);
    }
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

  // The mirror's text in pieces: tokens, and the trigger being typed, which the menu anchors to.
  const anchorAt = open ? padCaret(ranges, start) : -1;
  const marks = tokens.map((r) => ({ ...r, token: true, anchor: r.start === anchorAt }));
  if (open && !marks.some((m) => m.anchor)) marks.push({ start: anchorAt, end: anchorAt + trigger.length, token: false, anchor: true });
  marks.sort((a, b) => a.start - b.start);

  return {
    picked: mentionsIn(value, picked, chips),
    shown,
    change,
    onKeyDown,
    inputProps: mentions && {
      ...aria,
      "aria-haspopup": "listbox" as const,
      onPointerDown: () => {
        byKey.current = false;
        pressed.current = ranges.length > 0;
      },
      onSelect: (e: SyntheticEvent<HTMLTextAreaElement>) => {
        const el = e.currentTarget;
        snap(el);
        sync(value, el.selectionStart === el.selectionEnd ? unpad(el.value.slice(0, el.selectionStart), chips).length : undefined, ranges, false);
      },
      onCopy: copy,
      onCut: copy,
      onBlur: () => s.setOpen(false),
      onScroll: (e: UIEvent<HTMLTextAreaElement>) => { if (mirrorRef.current) mirrorRef.current.scrollTop = e.currentTarget.scrollTop; },
    },
    mirror: mirrored && (
      <div ref={mirrorRef} className={cx(inputClass, "mentions__mirror")} aria-hidden>
        {marks.map((m, i) => (
          <Fragment key={m.start}>
            {shown.slice(marks[i - 1]?.end ?? 0, m.start)}
            <span ref={m.anchor ? anchorRef : undefined} style={m.anchor ? anchorStyle : undefined} className={m.token ? "mentions__token" : undefined}>{shown.slice(m.start, m.end)}</span>
          </Fragment>
        ))}
        {/* A block drops its last line break; the textarea doesn't. */}
        {`${shown.slice(marks.at(-1)?.end ?? 0)}\n`}
      </div>
    ),
    menu: open && (
      <div ref={menuRef} popover="manual" className="dropdown__menu autocomplete__menu mentions__menu" style={menuStyle}>
        <SuggestionMenu id={listId} results={s.results} active={s.active} loading={s.loading} canCreate={false} query={s.query} onPick={pick} onHover={s.setActive} />
      </div>
    ),
  };
}
