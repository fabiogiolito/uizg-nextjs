"use client";

import { TrendChart, type AxisProps, type ChartProps } from "./chart";
import { useLabels } from "./Locale";

export type AreaChartProps = ChartProps & AxisProps & {
  /** Stack the series so the top edge shows the total. Otherwise the areas overlap from the baseline. */
  stacked?: boolean;
  /** Smooth curves through the points; false draws straight segments. */
  curved?: boolean;
};

/** One or more series as filled areas over shared categories, overlapping or stacked into a total. Plain SVG that fills its container's width. */
export function AreaChart({ stacked, curved = true, ...props }: AreaChartProps) {
  const t = useLabels();
  return <TrendChart props={props} name={stacked ? t.stackedAreaChart : t.areaChart} area stacked={stacked} curved={curved} />;
}
