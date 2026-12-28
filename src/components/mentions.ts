/** Mentions in plain text: exact strings such as "@Ada Lovelace" or "/summarize", found as whole words. */

/** Text the value stores in one form and shows in another: "{{name}}" as "Name". */
export type Chip = { text: string; label: string };

/** `label` is what the range shows, when that isn't its own text. */
export type TextRange = { start: number; end: number; label?: string };

/**
 * Where the mentions are in the text, in order. The longest wins, so "@Ada Lovelace" isn't cut to "@Ada", and "@Adam" isn't "@Ada".
 * Chips have their own delimiters, so they're found inside words too ("{{count}}px").
 */
export function mentionRanges(text: string, mentions: string[] = [], chips: Chip[] = []): TextRange[] {
  const any = (list: string[]) => list.filter(Boolean).sort((a, b) => b.length - a.length).map((m) => m.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&")).join("|");
  const words = any(mentions);
  const patterns = [any(chips.map((c) => c.text)), words && `(?<![\\p{L}\\p{N}_])(?:${words})(?![\\p{L}\\p{N}_])`].filter(Boolean);
  if (!patterns.length) return [];
  const labels = new Map(chips.map((c) => [c.text, c.label]));
  return Array.from(text.matchAll(new RegExp(patterns.join("|"), "gu")), (m) => {
    const label = labels.get(m[0]);
    return { start: m.index, end: m.index + m[0].length, ...(label !== undefined && { label }) };
  });
}

/** The mentions that are in the text, once each, in reading order. */
export const mentionsIn = (text: string, mentions: string[], chips?: Chip[]) =>
  [...new Set(mentionRanges(text, mentions, chips).map((r) => text.slice(r.start, r.end)))];

/** A caret inside a range moves to its nearest edge. With `from`, the caret came from there by keyboard, so it always gets past the range. */
export function snapCaret(ranges: TextRange[], caret: number, from?: number): number {
  const r = ranges.find((x) => caret > x.start && caret < x.end);
  if (!r) return caret;
  const near = caret - r.start < r.end - caret ? r.start : r.end;
  if (from === undefined) return near;
  if (caret < from) return near < from ? near : r.start;
  return near > from ? near : r.end;
}

/** When going from `before` to `after` (caret at `caret`) deleted part of a range, the text and caret with the whole range deleted. */
export function deleteWhole(before: string, after: string, caret: number, ranges: TextRange[]): { value: string; caret: number } | undefined {
  const end = caret + before.length - after.length;
  if (end <= caret || before.slice(0, caret) + before.slice(end) !== after) return;
  const cut = ranges.filter((r) => r.start < end && r.end > caret);
  const from = Math.min(caret, ...cut.map((r) => r.start));
  const to = Math.max(end, ...cut.map((r) => r.end));
  if (from === caret && to === end) return;
  return { value: before.slice(0, from) + before.slice(to), caret: from };
}

/**
 * Padding shown on each side of a mention in Composer and Textarea, never part of its value. A narrow no-break space is about a fifth of an em,
 * roughly --space-1 at the base size, and lines don't break next to it, so it stays with the mention.
 * ponytail: a narrow no-break space the user pastes is dropped too; tell them apart by position if someone needs it.
 */
export const MENTION_PAD = "\u202f";

/** Text as wide as with plain spaces, but that doesn't wrap at them. */
const unbroken = (text: string) => text.replaceAll(" ", "\u00a0");

/** The text without padding, with chips back in their stored form and the plain spaces padMentions replaced. ponytail: a no-break space in a mention's own label becomes plain too. */
export const unpad = (text: string, chips: Chip[] = []) =>
  chips.reduce((t, c) => t.replaceAll(MENTION_PAD + unbroken(c.label) + MENTION_PAD, () => c.text), text)
    .replace(/\u202f([^\u202f]*)\u202f/g, (_, mention: string) => mention.replaceAll("\u00a0", " ")).replaceAll(MENTION_PAD, "");

/** The text with padding around its ranges, and no-break spaces (as long and as wide as plain ones) in them, so each wraps whole. */
export const padMentions = (text: string, ranges: TextRange[]) =>
  ranges.map((r, i) => text.slice(ranges[i - 1]?.end ?? 0, r.start) + MENTION_PAD + unbroken(r.label ?? text.slice(r.start, r.end)) + MENTION_PAD).join("") + text.slice(ranges.at(-1)?.end ?? 0);

/** How much longer a range is when shown. */
const growth = (r: TextRange) => (r.label === undefined ? 0 : r.label.length - (r.end - r.start)) + 2;

/** Where the ranges are in the padded text, padding included. */
export const padRanges = (ranges: TextRange[]): TextRange[] => {
  let shift = 0;
  return ranges.map((r) => ({ start: r.start + shift, end: r.end + (shift += growth(r)) }));
};

/** Where a caret outside the ranges is in the padded text. */
export const padCaret = (ranges: TextRange[], caret: number) => ranges.reduce((at, r) => (r.end <= caret ? at + growth(r) : at), caret);

/** How a template stores a variable: "{{name}}". */
export const variableText = (name: string) => `{{${name}}}`;

/** The template with its variables filled in: fillVariables("Hello {{name}}", { name: "Ada" }) is "Hello Ada". Variables without a value stay as they are. */
export const fillVariables = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{\{([^{}]+)\}\}/g, (text, name: string) => (Object.hasOwn(values, name) ? String(values[name]) : text));
