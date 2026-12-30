"use client";

import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";

type ProgressColor = "default" | "primary" | "success" | "warning" | "danger";

/** A mark on the bar: the filled part past `at` (a percentage, 0 to 100) takes `color`. */
export type ProgressThreshold = { at: number; color: ProgressColor; /** Under the mark. Defaults to "70%". */ label?: ReactNode };

const colorVar = (c: ProgressColor) => (c === "default" ? "var(--color-text)" : `var(--color-${c})`);

export type ProgressProps = {
  /** Done amount out of max. Leave it out for an indeterminate bar. */
  value?: number;
  max?: number;
  /** Accent color. Default uses the text color. */
  color?: ProgressColor;
  size?: "sm" | "md" | "lg";
  /** Show the percentage next to the bar. */
  showValue?: boolean;
  /** Split it into this many segments, filled by value rounded to whole segments. */
  segments?: number;
  /** Marks where the fill changes color, e.g. [{ at: 70, color: "warning" }, { at: 90, color: "danger" }]. */
  thresholds?: ProgressThreshold[];
  /** Hide the labels under the threshold marks. */
  hideThresholdLabels?: boolean;
  /** Accessible name. */
  label?: string;
  className?: string;
};

/** Determinate or indeterminate progress as a bar, for uploads, syncs and quotas. */
export function Progress({ value, max = 100, color = "default", size = "md", showValue, segments, thresholds, hideThresholdLabels, label, className }: ProgressProps) {
  const t = useLabels();
  const indeterminate = value === undefined;
  const pct = indeterminate ? 0 : Math.round((Math.min(Math.max(value, 0), max) / max) * 100);
  const segs = !indeterminate && segments ? segments : 0;
  const filled = Math.round((pct / 100) * segs);
  const sorted = thresholds?.length ? [...thresholds].sort((a, b) => a.at - b.at) : undefined;
  const marks = sorted;
  const bar = segs ? (
    <span className="progress__segments">
      {Array.from({ length: segs }, (_, i) => {
        // A segment takes the color of the last mark before its end, so the one a mark falls in turns too.
        const c = i < filled ? sorted?.filter((m) => m.at < ((i + 1) / segs) * 100).at(-1)?.color : undefined;
        return <span key={i} className={cx("progress__segment", i < filled && "progress__segment--on")} style={c ? ({ "--progress-accent": colorVar(c) } as CSSProperties) : undefined} />;
      })}
    </span>
  ) : (
    <span className="progress__track">
      <span
        className="progress__indicator"
        style={indeterminate ? undefined : {
          width: `${pct}%`,
          // Hard color stops sized to the track (the track is a container), so they stay put as the width changes.
          ...(marks && { backgroundImage: `linear-gradient(to right, var(--progress-accent) ${marks[0].at}%, ${marks.map((m, i) => `${colorVar(m.color)} ${m.at}% ${marks[i + 1]?.at ?? 100}%`).join(", ")})` }),
        }}
      />
    </span>
  );
  return (
    <div
      role="progressbar"
      aria-label={label ?? t.progress}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : 100}
      aria-valuenow={indeterminate ? undefined : pct}
      className={cx("progress", "progress--bar", color !== "default" && `progress--${color}`, size !== "md" && `progress--${size}`, indeterminate && "progress--indeterminate", segs > 0 && "progress--segments", marks && "progress--thresholds", className)}
    >
      {marks && !hideThresholdLabels ? (
        <span className="progress__meter">
          {bar}
          <span className="progress__marks" aria-hidden>
            {marks.map((m) => (
              <span key={m.at} className="progress__mark" style={{ insetInlineStart: `${m.at}%`, color: !indeterminate && m.at <= pct ? colorVar(m.color) : undefined }}>{m.label ?? `${m.at}%`}</span>
            ))}
          </span>
        </span>
      ) : bar}
      {showValue && !indeterminate && <span className="progress__value">{pct}%</span>}
    </div>
  );
}
