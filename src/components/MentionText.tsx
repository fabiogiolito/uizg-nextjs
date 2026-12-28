import { mentionRanges } from "./mentions";
import { Token } from "./Token";

/** Text whose mentions, exact strings such as "@Ada Lovelace" or "/summarize", show as small Tokens. Used by Message and Markdown. */
export function MentionText({ text, mentions }: { text: string; mentions?: string[] }) {
  const ranges = mentionRanges(text, mentions);
  return (
    <>
      {ranges.map((r, i) => (
        [text.slice(ranges[i - 1]?.end ?? 0, r.start), <Token key={r.start} size="sm" label={text.slice(r.start, r.end)} className="mention-token" />]
      ))}
      {text.slice(ranges.at(-1)?.end ?? 0)}
    </>
  );
}
