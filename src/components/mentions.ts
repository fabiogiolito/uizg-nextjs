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
