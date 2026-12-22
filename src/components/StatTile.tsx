import type { ReactNode } from "react";
import { cx } from "./cx";
import { Card } from "./Card";
import { Icon } from "./Icon";
import { Sparkline, type SparklineProps } from "./Sparkline";
import { Text } from "./Text";

export type StatTileProps = {
  label: ReactNode;
  /** The figure, already formatted: "$48,200", "1,284", "3.2s". */
  value: ReactNode;
  /** Change against the previous period. The sign sets the arrow; the color comes from whether that is good. */
  delta?: number;
  /** Appended to the delta: "%" by default, "" for absolute numbers, " pts" and so on. */
  deltaSuffix?: string;
  /** Lower is better (churn, response time, errors): a drop shows as good. */
  invert?: boolean;
  /** Caption under the value, e.g. "vs. last 30 days". */
  caption?: ReactNode;
  /** Values for a sparkline at the bottom of the tile. */
  trend?: number[];
  trendVariant?: SparklineProps["variant"];
  className?: string;
};

/** A KPI: label, big value, change against the last period with an up or down arrow, and an optional sparkline. */
export function StatTile({ label, value, delta, deltaSuffix = "%", invert, caption, trend, trendVariant = "area", className }: StatTileProps) {
  const dir = !delta ? "flat" : delta > 0 ? "up" : "down";
  const tone = dir === "flat" ? "neutral" : (dir === "up") !== !!invert ? "good" : "bad";
  const amount = `${Math.abs(delta ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}${deltaSuffix}`;
  return (
    <Card className={cx("stat-tile", className)}>
      <Text size="sm" tone="muted">{label}</Text>
      <div className="stat-tile__row">
        <Text size="title" as="p" numeric>{value}</Text>
        {delta !== undefined && (
          <span className={cx("stat-tile__delta", `stat-tile__delta--${tone}`)}>
            <Icon name={dir === "up" ? "arrowUpRight" : dir === "down" ? "arrowDownRight" : "arrowRight"} />
            {/* Screen readers get the word for the arrow. */}
            <span className="visually-hidden">{dir === "up" ? "Up " : dir === "down" ? "Down " : "No change, "}</span>
            {amount}
          </span>
        )}
      </div>
      {caption && <Text size="sm" tone="subtle">{caption}</Text>}
      {trend && trend.length > 0 && <Sparkline data={trend} variant={trendVariant} color={tone === "good" ? "success" : tone === "bad" ? "danger" : "default"} className="stat-tile__sparkline" />}
    </Card>
  );
}
