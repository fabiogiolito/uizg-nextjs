"use client";

import { ChartFrame, GAP, useChart, type ChartProps } from "./chart";
import { cx } from "./cx";
import { useLabels, useNumberFormat } from "./Locale";
import { Text } from "./Text";

/** One step of the funnel, in order. color overrides the chart's color for this step. */
export type FunnelStep = { label: string; value: number; color?: string };

export type FunnelChartProps = Pick<ChartProps, "formatter" | "tooltipFormatter" | "table" | "title" | "description" | "trailing" | "label" | "height" | "className"> & {
  steps: FunnelStep[];
  /** horizontal: a bar per row, narrowing downwards. vertical: a column per step, narrowing to the right. */
  orientation?: "horizontal" | "vertical";
  /** Color of every step without its own. Defaults to --chart-1. */
  color?: string;
  /** Each step's value next to its bar. Off, it stays in the tooltip. */
  showValues?: boolean;
  /** Share of the first step and change from the previous one, e.g. "62% · −18%". Off, it stays in the tooltip. */
  showConversion?: boolean;
};

const PAD = 8;

/** Steps of a process as tapered bars, each narrowing to the size of the next, with conversion from the first and previous step. */
export function FunnelChart({ steps, orientation = "horizontal", color = "var(--chart-1)", showValues = true, showConversion = true, formatter: ownFormatter, tooltipFormatter: ownTooltipFormatter, className, ...rest }: FunnelChartProps) {
  const t = useLabels();
  const number = useNumberFormat();
  const formatter = ownFormatter ?? number;
  const tooltipFormatter = ownTooltipFormatter ?? formatter;
  const chart = useChart(steps.length);
  const { width, height, font, active } = chart;
  const horizontal = orientation === "horizontal";
  const values = steps.map((s) => (Number.isFinite(s.value) ? Math.max(0, s.value) : 0));
  const max = Math.max(...values, 0) || 1;
  // Share of the first step and change from the previous; blank where there's nothing to divide by.
  const share = values.map((v) => (values[0] ? `${Math.round((v / values[0]) * 100)}%` : ""));
  const change = values.map((v, i) => {
    if (!i || !values[i - 1]) return "";
    const n = Math.round((v / values[i - 1] - 1) * 100);
    return `${n < 0 ? "−" : n > 0 ? "+" : ""}${Math.abs(n)}%`;
  });

  // ponytail: text widths are estimated from character count, as in plotBox.
  const widest = (texts: string[]) => Math.max(0, ...texts.map((t) => t.length)) * font * 0.6;
  const line = font * 1.5;
  const band = (horizontal ? height : width) / Math.max(1, steps.length);
  const valueW = showValues ? widest(values.map(formatter)) : 0;
  const conversionW = showConversion ? widest(share.map((s, i) => (change[i] ? `${s} · ${change[i]}` : s))) : 0;
  // Rows too short for two lines put the value and conversion side by side; columns too narrow break the conversion in two.
  const inline = horizontal && band < line * 2;
  const figuresW = inline ? valueW + conversionW + (valueW && conversionW ? PAD : 0) : Math.max(valueW, conversionW);
  const split = !horizontal && conversionW > band;
  const figuresH = (showValues ? line : 0) + (showConversion ? line * (split ? 2 : 1) : 0);
  // The bars' area across the steps: between the labels and the figures.
  const start = horizontal ? Math.min(width / 3, widest(steps.map((s) => s.label))) + PAD : figuresH + PAD;
  const end = horizontal ? width - (figuresW && figuresW + PAD) : height - line - PAD;
  const room = Math.max(0, end - start);
  const center = start + room / 2;
  const half = (v: number) => (v > 0 ? Math.max(1, ((v / max) * room) / 2) : 0);

  const a = active?.i;
  const name = t.funnelChart;
  const tipRows = a === undefined ? [] : [
    { label: "", value: tooltipFormatter(values[a]) },
    ...(a && share[a] ? [{ label: t.shareOf(steps[0].label), value: share[a] }] : []),
    ...(change[a] ? [{ label: t.changeFrom(steps[a - 1].label), value: change[a] }] : []),
  ].map((row) => ({ ...row, color: steps[a].color ?? color }));
  // The tooltip goes over a dimmed neighbour rather than the active bar: the row below (above for the last ones), or the column beside it.
  const tipFor = (i: number): [number, number] => {
    const tipH = line * (tipRows.length + 1) + PAD * 2;
    const [from, to] = [band * i, band * (i + 1)];
    if (horizontal) return [center, to + tipH <= height ? to + tipH / 2 : from - tipH / 2];
    if (to <= width / 2) return [to, center];
    if (from > width / 2) return [from, center];
    return [(from + to) / 2, center + half(values[i]) + tipH / 2];
  };
  return (
    <ChartFrame chart={chart} name={name} className={cx("funnel", className)}
      props={{ ...rest, formatter, data: [], index: t.funnelStep, series: [], legend: false }}
      summary={`${name}. ${steps.map((s, i) => `${s.label} ${formatter(values[i])}${i && share[i] ? ` (${share[i]})` : ""}`).join(", ")}`}
      tableData={{ head: [t.funnelStep, t.value, t.ofFirstStep, t.fromPreviousStep], rows: steps.map((s, i) => [s.label, formatter(values[i]), share[i], change[i]]) }}
      tipAt={a === undefined ? undefined : tipFor(a)}
      tip={a === undefined ? undefined : { title: steps[a].label, rows: tipRows }}
      onPoint={(x, y) => { const i = Math.floor((horizontal ? y : x) / band); return i >= 0 && i < steps.length ? i : null; }}>
      <svg width={width} height={height} aria-hidden="true">
        <g className={horizontal ? "chart__grow-x" : "chart__grow-y"} style={{ transformOrigin: horizontal ? `${center}px 0` : `0 ${center}px` }}>
          {steps.map((s, i) => {
            const [from, to] = [band * i + (i ? GAP / 2 : 0), band * (i + 1) - (i < steps.length - 1 ? GAP / 2 : 0)];
            const [h0, h1] = [half(values[i]), half(values[i + 1] ?? values[i])];
            const pts = [[from, center - h0], [to, center - h1], [to, center + h1], [from, center + h0]];
            return <polygon key={i} className={cx("funnel__bar", a !== undefined && a !== i && "funnel__bar--dim")} points={pts.map(([along, across]) => (horizontal ? `${across},${along}` : `${along},${across}`)).join(" ")} fill={s.color ?? color} />;
          })}
        </g>
      </svg>
      {steps.map((s, i) => {
        const along = horizontal ? { top: band * i, height: band } : { left: band * i, width: band };
        return (
          <div key={i} className={cx("funnel__step", !horizontal && "funnel__step--vertical")} style={along} aria-hidden="true">
            <Text as="span" size="sm" className="funnel__label" style={horizontal ? { maxWidth: start - PAD } : undefined}>{s.label}</Text>
            {(showValues || showConversion) && (
              <span className={cx("funnel__figures", inline && "funnel__figures--inline")}>
                {showValues && <Text as="span" size="sm" weight="medium" numeric>{formatter(values[i])}</Text>}
                {showConversion && share[i] && <Text as="span" size="xs" tone="muted" numeric><span>{share[i]}</span>{change[i] && (split ? <><br /><span>{change[i]}</span></> : <span> · {change[i]}</span>)}</Text>}
              </span>
            )}
          </div>
        );
      })}
    </ChartFrame>
  );
}
