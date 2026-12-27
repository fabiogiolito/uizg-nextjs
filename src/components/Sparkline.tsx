import { useId } from "react";
import { cx } from "./cx";

export type SparklineProps = {
  /** Values in order, oldest first. */
  data: number[];
  /** line: a stroke. area: the stroke over a soft fill down to the baseline. bars: a column per value, up from zero. */
  variant?: "line" | "area" | "bars";
  /** Stroke color. Default uses the text color, so it follows whatever sets color around it. */
  color?: "default" | "primary" | "success" | "warning" | "danger";
  /** Accessible name. Defaults to a summary of the trend. */
  label?: string;
  className?: string;
};

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

/** "Up from 12 to 30, low 8, high 31": what a glance at the line tells a sighted reader. */
export function describeTrend(data: number[], format: (n: number) => string = fmt) {
  if (data.length < 2) return data.length ? `Value ${format(data[0])}` : "No data";
  const first = data[0];
  const last = data[data.length - 1];
  const dir = last > first ? "Up" : last < first ? "Down" : "Flat";
  return `${dir} from ${format(first)} to ${format(last)}, low ${format(Math.min(...data))}, high ${format(Math.max(...data))}`;
}

/**
 * A tiny inline line, area or bar chart without axes, for trends next to a number. It stretches to its
 * box (the stroke keeps its width) and is a single image to assistive tech, labelled with the trend.
 */
export function Sparkline({ data, variant = "line", color = "default", label, className }: SparklineProps) {
  const id = useId();
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  // 100 x 32 units; a 2-unit inset keeps the stroke from clipping at the top and bottom.
  const points = data.map((v, i) => [data.length > 1 ? (i / (data.length - 1)) * 100 : 50, 30 - ((v - min) / range) * 28] as const);
  if (variant === "bars") {
    // Bars grow from zero (or the lowest value, if any are negative), so their heights compare honestly.
    const base = Math.min(0, min);
    const span = max - base || 1;
    const slot = 100 / Math.max(data.length, 1);
    return (
      <svg role="img" aria-label={label ?? describeTrend(data)} viewBox="0 0 100 32" preserveAspectRatio="none" className={cx("sparkline", "sparkline--bars", color !== "default" && `sparkline--${color}`, className)}>
        {data.map((v, i) => {
          const h = Math.max(((v - base) / span) * 32, 1);
          return <rect key={i} className="sparkline__bar" x={i * slot + slot * 0.15} width={slot * 0.7} y={32 - h} height={h} fill="currentColor" />;
        })}
      </svg>
    );
  }
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
  return (
    <svg role="img" aria-label={label ?? describeTrend(data)} viewBox="0 0 100 32" preserveAspectRatio="none" className={cx("sparkline", color !== "default" && `sparkline--${color}`, className)}>
      {variant === "area" && data.length > 1 && (
        <>
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.25" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="sparkline__area" d={`${line} L100 32 L0 32 Z`} fill={`url(#${id}-fill)`} />
        </>
      )}
      {data.length > 0 && <path className="sparkline__line" d={line} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}
