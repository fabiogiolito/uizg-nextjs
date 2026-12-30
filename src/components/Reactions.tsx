"use client";

import { useState } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { EmojiPicker } from "./EmojiPicker";
import { useLabels } from "./Locale";
import { Popover } from "./Popover";
import { Tooltip } from "./Tooltip";

export type ReactionData = {
  emoji: string;
  count: number;
  /** The current user reacted with this emoji. */
  reacted?: boolean;
  /** Who reacted, listed in a tooltip on the chip. */
  users?: string[];
};

export const defaultReactionEmojis = ["👍", "❤️", "😂", "🎉", "😮", "🚀"];

/** quick: a pill of the quick emojis. more: the pill plus a "+" that opens the full picker. full: the full picker straight away. */
export type ReactionPickerMode = "quick" | "more" | "full";

export type ReactionPickerProps = {
  /** Called with the picked emoji. */
  onReact: (emoji: string) => void;
  /** The quick emojis: the pill, or the full picker's first row. */
  emojis?: string[];
  /** Marks the emojis the current user already reacted with. */
  reactions?: ReactionData[];
  mode?: ReactionPickerMode;
  size?: "sm" | "md";
  className?: string;
};

/** A small ghost button that opens a pill of quick emojis or a full EmojiPicker in a Popover; picking one calls onReact and closes. */
export function ReactionPicker({ onReact, emojis = defaultReactionEmojis, reactions, mode = "quick", size = "md", className }: ReactionPickerProps) {
  const t = useLabels();
  const [expanded, setExpanded] = useState(false);
  const full = mode === "full" || expanded;
  const selected = reactions?.filter((r) => r.reacted).map((r) => r.emoji) ?? [];
  return (
    <Popover
      className={className}
      panelClassName={full ? "reactions__picker" : "reactions__quick"}
      panelLabel={t.addReaction}
      onOpenChange={(open) => !open && setExpanded(false)}
      trigger={(props) => (
        <Tooltip content={t.addReaction} side="bottom">
          <Button {...props} size={size === "sm" ? "xs" : "sm"} variant="ghost" icon="smilePlus" aria-label={t.addReaction} className="reactions__add" />
        </Tooltip>
      )}
      content={(close) =>
        full ? (
          <EmojiPicker autoFocus quick={emojis} selected={selected} onSelect={(emoji) => { onReact(emoji); close(); }} />
        ) : (
          <>
            {emojis.map((emoji, i) => (
              <button key={emoji} type="button" autoFocus={i === 0} aria-pressed={selected.includes(emoji)} className="emoji-picker__emoji reactions__option" onClick={() => { onReact(emoji); close(); }}>
                {emoji}
              </button>
            ))}
            {mode === "more" && <Button variant="ghost" icon="plus" aria-label={t.moreEmoji} className="reactions__more" onClick={() => setExpanded(true)} />}
          </>
        )
      }
    />
  );
}

export type ReactionsProps = {
  reactions: ReactionData[];
  /** Called with the emoji to toggle: from a chip, or picked in the add-reaction picker. Without it the chips are read-only. */
  onReact?: (emoji: string) => void;
  /** Quick picks in the add-reaction picker's first row. */
  emojis?: string[];
  /** Show the add-reaction button (needs onReact). On by default. */
  picker?: boolean;
  /** What the add-reaction button opens. Default quick. */
  pickerMode?: ReactionPickerMode;
  size?: "sm" | "md";
  className?: string;
};

/** Emoji chips with counts, highlighted when you reacted; clicking one toggles your reaction. Ends with an add-reaction button. */
export function Reactions({ reactions, onReact, emojis, picker = true, pickerMode, size = "md", className }: ReactionsProps) {
  const shown = reactions.filter((r) => r.count > 0);
  if (!shown.length && !(onReact && picker)) return null;
  return (
    <div className={cx("reactions", size === "sm" && "reactions--sm", className)}>
      {shown.map((r) => {
        const chip = (
          <Button
            key={r.emoji}
            size={size === "sm" ? "xs" : "sm"}
            variant="flat"
            color={r.reacted ? "primary" : "default"}
            aria-pressed={onReact ? !!r.reacted : undefined}
            aria-label={`${r.emoji} ${r.count}`}
            disabled={!onReact}
            className="reactions__chip"
            onClick={() => onReact?.(r.emoji)}
          >
            <span className="reactions__emoji" aria-hidden>{r.emoji}</span>
            <span className="reactions__count" aria-hidden>{r.count}</span>
          </Button>
        );
        return r.users?.length ? <Tooltip key={r.emoji} content={r.users.join(", ")}>{chip}</Tooltip> : chip;
      })}
      {onReact && picker && <ReactionPicker onReact={onReact} emojis={emojis} reactions={reactions} mode={pickerMode} size={size} />}
    </div>
  );
}
