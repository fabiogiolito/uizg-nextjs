import type { ReactNode } from "react";
import { cx } from "./cx";
import { Progress } from "./Progress";

export type UsageMeterProps = {
  label: string;
  used: number;
  limit: number;
  /** After the numbers: "GB", "seats", "requests". */
  unit?: string;
  /** Formats both numbers; defaults to the locale's grouping. */
  format?: (n: number) => string;
  /** Share of the limit (0 to 1) from which the meter turns to warning. */
  warnAt?: number;
  /** Shown under the bar, e.g. when the quota resets or an upgrade link. Replaced by the over-limit note when over. */
  hint?: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
};

/** A quota: label, used of limit with units and a Progress bar that turns warning near the limit and danger past it. */
export function UsageMeter({ label, used, limit, unit, format = (n) => n.toLocaleString(), warnAt = 0.8, hint, size = "md", className }: UsageMeterProps) {
  const ratio = limit > 0 ? used / limit : 1;
  const state = used > limit ? "over" : ratio >= warnAt ? "warning" : "ok";
  const u = unit ? ` ${unit}` : "";
  return (
    <div className={cx("usage-meter", `usage-meter--${state}`, className)}>
      <div className="usage-meter__row">
        <span className="usage-meter__label">{label}</span>
        <span className="usage-meter__value">
          <strong>{format(used)}</strong> / {format(limit)}{u}
        </span>
      </div>
      <Progress value={Math.min(used, limit)} max={limit || 1} size={size} label={`${label}: ${format(used)} of ${format(limit)}${u}`} color={state === "over" ? "danger" : state === "warning" ? "warning" : "default"} />
      {state === "over" ? <p className="usage-meter__hint">{format(used - limit)}{u} over the limit</p> : hint && <p className="usage-meter__hint">{hint}</p>}
    </div>
  );
}
