import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";

type ProgressColor = "default" | "primary" | "success" | "warning" | "danger";

/** A mark on the bar: the filled part past `at` (a percentage, 0 to 100) takes `color`. */
export type ProgressThreshold = { at: number; color: ProgressColor; /** Under the mark. Defaults to "70%". */ label?: ReactNode };

const colorVar = (c: ProgressColor) => (c === "default" ? "var(--color-text)" : `var(--color-${c})`);

export type ProgressProps = {
  /** Done amount out of max. Leave it out for an indeterminate bar or ring. */
  value?: number;
  max?: number;
  /** bar: a track across the width. ring: a circle sized like an icon. */
  shape?: "bar" | "ring";
  /** Accent color. Default uses the text color. */
  color?: ProgressColor;
  size?: "sm" | "md" | "lg";
  /** Show the percentage next to the bar or ring. */
  showValue?: boolean;
  /** Bar only: split it into this many segments, filled by value rounded to whole segments. */
  segments?: number;
  /** Marks where the fill changes color, e.g. [{ at: 70, color: "warning" }, { at: 90, color: "danger" }]. A ring takes the color of the last mark reached. */
  thresholds?: ProgressThreshold[];
  /** Hide the labels under the threshold marks. */
  hideThresholdLabels?: boolean;
  /** Accessible name. */
  label?: string;
  className?: string;
};

/** Determinate or indeterminate progress as a bar or a ring, for uploads, syncs and quotas. */
export function Progress({ value, max = 100, shape = "bar", color = "default", size = "md", showValue, segments, thresholds, hideThresholdLabels, label = "Progress", className }: ProgressProps) {
  const indeterminate = value === undefined;
  const pct = indeterminate ? 0 : Math.round((Math.min(Math.max(value, 0), max) / max) * 100);
  const segs = shape === "bar" && !indeterminate && segments ? segments : 0;
  const filled = Math.round((pct / 100) * segs);
  const sorted = thresholds?.length ? [...thresholds].sort((a, b) => a.at - b.at) : undefined;
  const marks = shape === "bar" ? sorted : undefined;
  // Color at a point along the bar: the last mark at or before it, else the base color.
  const colorAt = (p: number) => sorted?.filter((m) => m.at <= p).at(-1)?.color;
  const reached = indeterminate ? undefined : colorAt(pct);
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
      aria-label={label}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : 100}
      aria-valuenow={indeterminate ? undefined : pct}
      style={shape === "ring" && reached ? ({ "--progress-accent": colorVar(reached) } as CSSProperties) : undefined}
      className={cx("progress", `progress--${shape}`, color !== "default" && `progress--${color}`, size !== "md" && `progress--${size}`, indeterminate && "progress--indeterminate", segs > 0 && "progress--segments", marks && "progress--thresholds", className)}
    >
      {shape === "ring" ? (
        // pathLength 100 makes the dash length the percentage.
        <svg className="progress__ring" viewBox="0 0 24 24" fill="none" strokeWidth={2.5} strokeLinecap="round" aria-hidden>
          <circle className="progress__track" cx="12" cy="12" r="9" />
          <circle className="progress__indicator" cx="12" cy="12" r="9" pathLength={100} strokeDasharray={`${indeterminate ? 25 : pct} 100`} transform="rotate(-90 12 12)" />
        </svg>
      ) : marks && !hideThresholdLabels ? (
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
