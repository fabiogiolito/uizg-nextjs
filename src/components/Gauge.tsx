import type { ReactNode } from "react";
import { GaugeView } from "./GaugeView";

type GaugeColor = "default" | "primary" | "success" | "warning" | "danger";

export type GaugeProps = {
  value: number;
  min?: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  /** Fill color. Default uses the text color. */
  color?: GaugeColor;
  /** Color by value: the last entry whose at is at or below value wins over color, e.g. [{ at: 80, color: "warning" }]. */
  thresholds?: { at: number; color: GaugeColor }[];
  /** Tick marks along the unfilled part instead of a solid track. A number sets how many. */
  ticks?: boolean | number;
  /** Small text after the value in the center, e.g. "%" or "GB". */
  unit?: ReactNode;
  /** Formats the value in the center and for screen readers. */
  formatter?: (value: number) => string;
  /** Replaces the value and unit in the center; null leaves it empty. */
  center?: ReactNode;
  /** Accessible name. */
  label?: string;
  className?: string;
};

/** A value on an open arc between min and max: storage, scores, quotas. The formatter runs here, so it also works from a server component. */
export function Gauge({ formatter, ...rest }: GaugeProps) {
  return <GaugeView {...rest} text={formatter?.(rest.value)} />;
}
