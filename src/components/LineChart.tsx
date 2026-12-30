"use client";

import { TrendChart, type AxisProps, type ChartProps } from "./chart";
import { useLabels } from "./Locale";

export type LineChartProps = ChartProps & AxisProps & {
  /** Smooth curves through the points; false draws straight segments. */
  curved?: boolean;
  /** A dot on every data point. The hovered point always shows one. */
  points?: boolean;
};

/** One or more series as lines over shared categories, usually time. Plain SVG that fills its container's width. */
export function LineChart({ curved = true, points, ...props }: LineChartProps) {
  const t = useLabels();
  return <TrendChart props={props} name={t.lineChart} curved={curved} points={points} />;
}
