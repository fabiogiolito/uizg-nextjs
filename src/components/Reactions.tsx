"use client";

import { cx } from "./cx";
import { Button } from "./Button";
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

export const defaultReactionEmojis = ["👍", "❤️", "😂", "🎉", "😮", "😢", "🙏", "👀"];

export type ReactionPickerProps = {
  /** Called with the picked emoji. */
  onReact: (emoji: string) => void;
  /** Emojis in the picker. */
  emojis?: string[];
  /** Marks the emojis the current user already reacted with. */
  reactions?: ReactionData[];
  size?: "sm" | "md";
  className?: string;
};

/** A small ghost button that opens a grid of emojis in a Popover; picking one calls onReact and closes. */
export function ReactionPicker({ onReact, emojis = defaultReactionEmojis, reactions, size = "md", className }: ReactionPickerProps) {
  return (
    <Popover
      className={className}
      panelClassName="reactions__picker"
      panelLabel="Add reaction"
      trigger={(props) => (
        <Tooltip content="Add reaction" side="bottom">
          <Button {...props} size={size === "sm" ? "xs" : "sm"} variant="ghost" icon="smilePlus" aria-label="Add reaction" className="reactions__add" />
        </Tooltip>
      )}
      content={(close) =>
        emojis.map((emoji) => (
          <Button
            key={emoji}
            size="sm"
            variant="ghost"
            aria-pressed={!!reactions?.some((r) => r.emoji === emoji && r.reacted)}
            className="reactions__option"
            onClick={() => {
              onReact(emoji);
              close();
            }}
          >
            {emoji}
          </Button>
        ))
      }
    />
  );
}

export type ReactionsProps = {
  reactions: ReactionData[];
  /** Called with the emoji to toggle: from a chip, or picked in the add-reaction picker. Without it the chips are read-only. */
  onReact?: (emoji: string) => void;
  /** Emojis in the add-reaction picker. */
  emojis?: string[];
  /** Show the add-reaction button (needs onReact). On by default. */
  picker?: boolean;
  size?: "sm" | "md";
  className?: string;
};

/** Emoji chips with counts, highlighted when you reacted; clicking one toggles your reaction. Ends with an add-reaction button. */
export function Reactions({ reactions, onReact, emojis, picker = true, size = "md", className }: ReactionsProps) {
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
      {onReact && picker && <ReactionPicker onReact={onReact} emojis={emojis} reactions={reactions} size={size} />}
    </div>
  );
}
