"use client";

import { useState } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { ToggleButton } from "./ToggleButton";

export type FeedbackValue = "up" | "down" | null;

export type FeedbackProps = {
  value?: FeedbackValue;
  defaultValue?: FeedbackValue;
  onValueChange?: (value: FeedbackValue) => void;
  upLabel?: string;
  downLabel?: string;
  /** xs: plain ghost buttons with no pill, sized like a message's hover actions. */
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
};

/** Thumbs up and down in a pill. The picked one grows to fill the pill; click it again to undo. */
export function Feedback({ value, defaultValue = null, onValueChange, upLabel, downLabel, size = "sm", className }: FeedbackProps) {
  const t = useLabels();
  const [own, setOwn] = useState<FeedbackValue>(defaultValue);
  const current = value === undefined ? own : value;
  const set = (v: FeedbackValue) => {
    if (value === undefined) setOwn(v);
    onValueChange?.(v);
  };
  return (
    <div role="group" aria-label={t.feedback} className={cx("feedback", `feedback--${size}`, current && `feedback--${current}`, className)}>
      {(["up", "down"] as const).map((k) => (
        <ToggleButton
          key={k}
          variant="ghost"
          size={size === "xs" ? "sm" : size}
          icon={k === "up" ? "thumbsUp" : "thumbsDown"}
          aria-label={k === "up" ? (upLabel ?? t.helpful) : (downLabel ?? t.notHelpful)}
          pressed={current === k}
          inert={!!current && current !== k}
          onPressedChange={(on) => set(on ? k : null)}
          className="feedback__option"
        />
      ))}
    </div>
  );
}
