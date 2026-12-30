import type { ReactNode } from "react";
import type { Labels } from "./labels";

/* Where chart annotations go: the room they need around the plot, their pixel positions and their words. Drawing is in chart.tsx. */

type AnnotationStyle = {
  /** Text at the line's end or above the band. With a marker it isn't drawn: it's the marker's tooltip. Always part of the chart's summary for screen readers. */
  label?: string;
  /** A semantic color, or any CSS color such as "var(--chart-3)". Neutral by default. */
  color?: "primary" | "success" | "warning" | "danger" | (string & {});
  /** Lines only. Defaults to dashed across the value axis and solid across the other. */
  lineStyle?: "solid" | "dashed";
  /** Bands only: the end that fades to transparent. start is the lower value or earlier category. */
  fade?: "start" | "end" | "both";
  /** Any content on the line's end, outside the plot: an Avatar, an Icon. Icons take the annotation's color and Avatars get a ring in it. */
  marker?: ReactNode;
};

/**
 * A line, or a band when it has a second position. x is the category axis: a category's name, its position in data
 * (2.5 is halfway between two), or a value on a ScatterChart. y is the value axis. Infinity runs a band to the plot's edge.
 * Horizontal bar charts swap the axes on screen, not here.
 */
export type ChartAnnotation<X extends number | string = number | string> = AnnotationStyle & (
  | { x: X; x2?: X; y?: never; y2?: never }
  | { y: number; y2?: number; x?: never; x2?: never }
);

export type MarkerSize = { width: number; height: number };
type Box = { x0: number; x1: number; y0: number; y1: number };

const PAD = 8;
// ponytail: label widths are estimated from character count, as in plotBox.
export const textWidth = (s: string, font: number) => s.length * font * 0.6;
const SEMANTIC = ["primary", "success", "warning", "danger"];
export const annotationColor = (color?: string) => (color && SEMANTIC.includes(color) ? `var(--color-${color})` : color);

/** Finite values on one axis, for the scale to cover. */
export const annotatedValues = (list: ChartAnnotation[] = [], axis: "x" | "y") =>
  list.flatMap((a) => (axis === "x" ? [a.x, a.x2] : [a.y, a.y2])).filter((v): v is number => Number.isFinite(v));

/** Position of a category given by name or number; NaN when no category has that name. */
export function categoryIndex(names: string[], x: number | string) {
  if (typeof x === "number") return x;
  const i = names.indexOf(x);
  return i < 0 ? NaN : i;
}

/** True when the annotation is drawn as a vertical line or band, so its label and marker go above the plot. The others go to its right. */
const isUpright = (a: ChartAnnotation, horizontal: boolean) => (a.x !== undefined) !== horizontal;

/** Shrinks the plot box to leave room for labels and markers. pill is the room to keep above the plot for the highlight. */
export function annotationBox<B extends Box>(box: B, list: ChartAnnotation[] = [], sizes: Record<number, MarkerSize>, { width, height, font, horizontal = false, pill = 0 }: { width: number; height: number; font: number; horizontal?: boolean; pill?: number }): B {
  let { x0, x1, y0, y1 } = box;
  let top = 0;
  list.forEach((a, i) => {
    const m = a.marker ? sizes[i] ?? { width: 0, height: 0 } : null;
    if (isUpright(a, horizontal)) {
      top = Math.max(top, m ? m.height : a.label ? font + PAD / 2 : 0);
      // Half a marker on each side, for one on the first or last category. Wide ones slide inwards instead.
      const half = m ? Math.min(m.width / 2, PAD * 2) : 0;
      x0 = Math.max(x0, half);
      x1 = Math.min(x1, width - half);
    } else if (m) {
      x1 = Math.min(x1, width - m.width);
      y0 = Math.max(y0, m.height / 2);
      y1 = Math.min(y1, height - m.height / 2);
    } else if (a.label) x1 = Math.min(x1, width - textWidth(a.label, font) - PAD);
  });
  return { ...box, x0, x1, y0: y0 + top + pill, y1 };
}

export type PlacedAnnotation = {
  annotation: ChartAnnotation;
  /** Position in the annotations array. */
  i: number;
  upright: boolean;
  band: boolean;
  /** Pixels along the axis it targets. A line has from === to; a band runs from its lower value to its higher one. */
  from: number;
  to: number;
  dashed: boolean;
};

/** Pixel positions, leaving out what's off the plot or names no category. x gets the side of the category to use: -1 its start, 1 its end, 0 its middle. */
export function placeAnnotations(list: ChartAnnotation[] = [], box: Box, x: (v: number | string, side: -1 | 0 | 1) => number, y: (v: number) => number, horizontal = false): PlacedAnnotation[] {
  return list.flatMap((a, i) => {
    const upright = isUpright(a, horizontal);
    const [lo, hi] = upright ? [box.x0, box.x1] : [box.y0, box.y1];
    const onX = a.x !== undefined;
    const at = (v: number | string, side: -1 | 0 | 1) => (onX ? x(v, side) : y(v as number));
    const first = (a.x ?? a.y)!;
    const second = a.x2 ?? a.y2;
    const band = second !== undefined;
    // In order whichever way round they're given. Values grow upwards, so pixels alone don't say which is lower.
    const swap = band && (onX ? at(second, 0) < at(first, 0) : second < first);
    let from = !band ? at(first, 0) : at(swap ? second : first, -1);
    let to = !band ? from : at(swap ? first : second, 1);
    if (Number.isNaN(from) || Number.isNaN(to)) return [];
    if (!band && (from < lo - 0.5 || from > hi + 0.5)) return [];
    const clamp = (v: number) => Math.max(lo, Math.min(hi, v));
    from = clamp(from);
    to = clamp(to);
    if (band && from === to) return [];
    return [{ annotation: a, i, upright, band, from, to, dashed: (a.lineStyle ?? (onX ? "solid" : "dashed")) === "dashed" }];
  });
}

/** One phrase per annotation for the chart's summary. xName returns null for a position with no category. */
export function describeAnnotations(list: ChartAnnotation[] = [], xName: (v: number | string) => string | null, yName: (v: number) => string, labels: Pick<Labels, "annotationLine" | "annotationBand">) {
  return list.flatMap((a) => {
    const name = (v: number | string) => (a.x !== undefined ? xName(v) : yName(v as number));
    const first = name((a.x ?? a.y)!);
    const second = a.x2 ?? a.y2;
    const last = second === undefined ? "" : name(second);
    if (first === null || last === null) return [];
    return [second === undefined ? labels.annotationLine(first, a.label) : labels.annotationBand(first, last, a.label)];
  });
}
