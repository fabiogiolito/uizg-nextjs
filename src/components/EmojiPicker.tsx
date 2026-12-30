"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Input } from "./Input";
import { emojiCategories, type EmojiCategory } from "./emojiData";
import { cx } from "./cx";
import { useLabels } from "./Locale";

export type { EmojiCategory };

export type EmojiPickerProps = {
  /** Called with the picked emoji. */
  onSelect: (emoji: string) => void;
  /** A first row of quick picks, e.g. frequent emojis. Hidden while searching. */
  quick?: string[];
  /** Emojis to mark as already chosen. */
  selected?: string[];
  /** Emoji set by category, each emoji with its search words. Defaults to a curated set of common emojis, in the LocaleProvider's language when its labels have one. */
  categories?: EmojiCategory[];
  hideSearch?: boolean;
  /** Focus the search field (or the first emoji) on mount, e.g. inside a popover. */
  autoFocus?: boolean;
  className?: string;
};

/** Searchable grid of emojis in categories. Arrow keys move between emojis; Enter in the search picks the first result. */
export function EmojiPicker({ onSelect, quick, selected, categories: categoriesProp, hideSearch, autoFocus, className }: EmojiPickerProps) {
  const t = useLabels();
  const categories = categoriesProp ?? t.emojiCategories ?? emojiCategories;
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const scroll = useRef<HTMLDivElement>(null);

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) return [{ name: t.emojiResults, emojis: categories.flatMap((c) => c.emojis).filter(([, w]) => w.toLowerCase().includes(q)) }];
    const words = new Map(categories.flatMap((c) => c.emojis));
    return [...(quick?.length ? [{ name: t.frequentEmoji, emojis: quick.map((e): [string, string] => [e, words.get(e) ?? e]) }] : []), ...categories];
  }, [query, quick, categories, t]);
  const flat = sections.flatMap((s) => s.emojis);
  // Index of each section's first emoji in flat, for the roving tab stop.
  const starts = sections.map((_, k) => sections.slice(0, k).reduce((a, s) => a + s.emojis.length, 0));

  const focusAt = (i: number) => {
    const buttons = scroll.current?.querySelectorAll<HTMLButtonElement>(".emoji-picker__emoji");
    if (!buttons?.length) return;
    const n = Math.max(0, Math.min(buttons.length - 1, i));
    setActive(n);
    buttons[n].focus();
    buttons[n].scrollIntoView({ block: "nearest" });
  };
  const onGridKey = (e: KeyboardEvent) => {
    const grid = (e.target as HTMLElement).closest(".emoji-picker__grid");
    if (!grid) return;
    const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const rtl = getComputedStyle(grid).direction === "rtl";
    const step: Record<string, number> = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: cols, ArrowUp: -cols };
    if (e.key in step) focusAt(active + step[e.key]);
    else if (e.key === "Home") focusAt(0);
    else if (e.key === "End") focusAt(flat.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div className={cx("emoji-picker", className)}>
      {!hideSearch && (
        <Input
          size="sm"
          icon="search"
          placeholder={t.searchEmoji}
          aria-label={t.searchEmoji}
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && flat[0]) { e.preventDefault(); onSelect(flat[0][0]); }
            if (e.key === "ArrowDown") { e.preventDefault(); focusAt(0); }
          }}
        />
      )}
      <div ref={scroll} className="emoji-picker__scroll" onKeyDown={onGridKey}>
        {sections.map((s, k) => s.emojis.length > 0 && (
          <section key={s.name} className="emoji-picker__section">
            <div className="emoji-picker__heading">{s.name}</div>
            <div className="emoji-picker__grid" role="group" aria-label={s.name}>
              {s.emojis.map(([emoji, words], j) => {
                const n = starts[k] + j;
                return (
                  <button
                    key={`${s.name}-${emoji}`}
                    type="button"
                    className="emoji-picker__emoji"
                    tabIndex={n === active ? 0 : -1}
                    aria-label={words.split(" ").slice(0, 3).join(" ")}
                    aria-pressed={selected ? selected.includes(emoji) : undefined}
                    title={words.split(" ").slice(0, 3).join(" ")}
                    autoFocus={autoFocus && hideSearch && n === 0}
                    onFocus={() => setActive(n)}
                    onClick={() => onSelect(emoji)}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
        {!flat.length && <p className="emoji-picker__empty">{t.noEmoji}</p>}
      </div>
    </div>
  );
}
