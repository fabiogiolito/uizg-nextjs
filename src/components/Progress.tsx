import { cx } from "./cx";

export type ProgressProps = {
  /** Done amount out of max. Leave it out for an indeterminate bar or ring. */
  value?: number;
  max?: number;
  /** bar: a track across the width. ring: a circle sized like an icon. */
  shape?: "bar" | "ring";
  /** Accent color. Default uses the text color. */
  color?: "default" | "primary" | "success" | "warning" | "danger";
  size?: "sm" | "md" | "lg";
  /** Show the percentage next to the bar or ring. */
  showValue?: boolean;
  /** Bar only: split it into this many segments, filled by value rounded to whole segments. */
  segments?: number;
  /** Accessible name. */
  label?: string;
  className?: string;
};

/** Determinate or indeterminate progress as a bar or a ring, for uploads, syncs and quotas. */
export function Progress({ value, max = 100, shape = "bar", color = "default", size = "md", showValue, segments, label = "Progress", className }: ProgressProps) {
  const indeterminate = value === undefined;
  const pct = indeterminate ? 0 : Math.round((Math.min(Math.max(value, 0), max) / max) * 100);
  const segs = shape === "bar" && !indeterminate && segments ? segments : 0;
  const filled = Math.round((pct / 100) * segs);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : 100}
      aria-valuenow={indeterminate ? undefined : pct}
      className={cx("progress", `progress--${shape}`, color !== "default" && `progress--${color}`, size !== "md" && `progress--${size}`, indeterminate && "progress--indeterminate", segs > 0 && "progress--segments", className)}
    >
      {shape === "ring" ? (
        // pathLength 100 makes the dash length the percentage.
        <svg className="progress__ring" viewBox="0 0 24 24" fill="none" strokeWidth={2.5} strokeLinecap="round" aria-hidden>
          <circle className="progress__track" cx="12" cy="12" r="9" />
          <circle className="progress__indicator" cx="12" cy="12" r="9" pathLength={100} strokeDasharray={`${indeterminate ? 25 : pct} 100`} transform="rotate(-90 12 12)" />
        </svg>
      ) : segs ? (
        <span className="progress__segments">
          {Array.from({ length: segs }, (_, i) => <span key={i} className={cx("progress__segment", i < filled && "progress__segment--on")} />)}
        </span>
      ) : (
        <span className="progress__track">
          <span className="progress__indicator" style={indeterminate ? undefined : { width: `${pct}%` }} />
        </span>
      )}
      {showValue && !indeterminate && <span className="progress__value">{pct}%</span>}
    </div>
  );
}
