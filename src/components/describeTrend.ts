import { englishLabels, type Labels } from "./labels";

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

/** "Up from 12 to 30, low 8, high 31": what a glance at the line tells a sighted reader. Pass useLabels() to say it in the provider's language. */
export function describeTrend(data: number[], format: (n: number) => string = fmt, labels: Pick<Labels, "trend" | "singleValue" | "noData"> = englishLabels) {
  if (data.length < 2) return data.length ? labels.singleValue(format(data[0])) : labels.noData;
  const first = data[0];
  const last = data[data.length - 1];
  const direction = last > first ? "up" : last < first ? "down" : "flat";
  return labels.trend(direction, { from: format(first), to: format(last), low: format(Math.min(...data)), high: format(Math.max(...data)) });
}
