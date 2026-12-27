/* Shared by Heatmap and HeatmapTable: value → shade of one color in even steps. Pure, so heatmapTable.check.mjs can import it. */

/** Step from 0 (empty) to steps - 1 (fullest) for a value out of max. Any value above 0 gets at least step 1. */
export const intensity = (value: number, max: number, steps: number) =>
  value > 0 && max > 0 ? Math.min(steps - 1, Math.max(1, Math.ceil((value / max) * (steps - 1)))) : 0;

/** The color at a step, mixed into --heatmap-empty-color. Undefined at step 0, where the empty color itself shows. */
export const shade = (level: number, steps: number, color: string) =>
  level ? `color-mix(in srgb, ${color} ${Math.round((level / (steps - 1)) * 100)}%, var(--heatmap-empty-color))` : undefined;

type Row = { size?: number; values: (number | null)[] };

/** A row's values as percentages of its size. Null where there's no value or no size to divide by. */
export const percentOfSize = ({ size, values }: Row) => values.map((v) => (v == null || !size ? null : (v / size) * 100));

/** Average per column over the rows with a value there, weighted by size when every row has one. Null when there's nothing to average. */
export function averages(rows: Row[]): (number | null)[] {
  const weighted = rows.every((row) => row.size !== undefined);
  const weight = (row: Row) => (weighted ? row.size! : 1);
  return Array.from({ length: Math.max(0, ...rows.map((row) => row.values.length)) }, (_, c) => {
    const filled = rows.filter((row) => row.values[c] != null);
    const total = filled.reduce((s, row) => s + weight(row), 0);
    return total > 0 ? filled.reduce((s, row) => s + row.values[c]! * weight(row), 0) / total : null;
  });
}
