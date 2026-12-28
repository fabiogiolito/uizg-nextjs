/** Mentions in plain text: exact strings such as "@Ada Lovelace" or "/summarize", found as whole words. */

export type TextRange = { start: number; end: number };

/** Where the mentions are in the text, in order. The longest wins, so "@Ada Lovelace" isn't cut to "@Ada", and "@Adam" isn't "@Ada". */
export function mentionRanges(text: string, mentions: string[] = []): TextRange[] {
  const words = mentions.filter(Boolean).sort((a, b) => b.length - a.length).map((m) => m.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&"));
  if (!words.length) return [];
  const re = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${words.join("|")})(?![\\p{L}\\p{N}_])`, "gu");
  return Array.from(text.matchAll(re), (m) => ({ start: m.index, end: m.index + m[0].length }));
}

/** The mentions that are in the text, once each, in reading order. */
export const mentionsIn = (text: string, mentions: string[]) =>
  [...new Set(mentionRanges(text, mentions).map((r) => text.slice(r.start, r.end)))];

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
 * Padding shown on each side of a mention in Composer, never part of its value. A narrow no-break space is about a fifth of an em,
 * roughly --space-1 at the base size, and lines don't break next to it, so it stays with the mention.
 * ponytail: a narrow no-break space the user pastes is dropped too; tell them apart by position if someone needs it.
 */
export const MENTION_PAD = "\u202f";

/** The text without padding, and with the plain spaces padMentions replaced. ponytail: a no-break space in a mention's own label becomes plain too. */
export const unpad = (text: string) =>
  text.replace(/\u202f([^\u202f]*)\u202f/g, (_, mention: string) => mention.replaceAll("\u00a0", " ")).replaceAll(MENTION_PAD, "");

/** The text with padding around its ranges, and no-break spaces (as long and as wide as plain ones) in them, so each wraps whole. */
export const padMentions = (text: string, ranges: TextRange[]) =>
  ranges.map((r, i) => text.slice(ranges[i - 1]?.end ?? 0, r.start) + MENTION_PAD + text.slice(r.start, r.end).replaceAll(" ", "\u00a0") + MENTION_PAD).join("") + text.slice(ranges.at(-1)?.end ?? 0);

/** Where the ranges are in the padded text, padding included. */
export const padRanges = (ranges: TextRange[]): TextRange[] => ranges.map((r, i) => ({ start: r.start + 2 * i, end: r.end + 2 * i + 2 }));

/** Where a caret outside the ranges is in the padded text. */
export const padCaret = (ranges: TextRange[], caret: number) => caret + 2 * ranges.filter((r) => r.end <= caret).length;
