"use client";

import { TrendChart, type AxisProps, type ChartProps } from "./chart";

export type LineChartProps = ChartProps & AxisProps & {
  /** Smooth curves through the points; false draws straight segments. */
  curved?: boolean;
  /** A dot on every data point. The hovered point always shows one. */
  points?: boolean;
};

/** One or more series as lines over shared categories, usually time. Plain SVG that fills its container's width. */
export function LineChart({ curved = true, points, ...props }: LineChartProps) {
  return <TrendChart props={props} name="Line chart" curved={curved} points={points} />;
}
