/* Shared by Heatmap and CohortChart: value → shade of one color in even steps. Pure, so cohortChart.check.mjs can import it. */

/** Step from 0 (empty) to steps - 1 (fullest) for a value out of max. Any value above 0 gets at least step 1. */
export const intensity = (value: number, max: number, steps: number) =>
  value > 0 && max > 0 ? Math.min(steps - 1, Math.max(1, Math.ceil((value / max) * (steps - 1)))) : 0;

/** The color at a step, mixed into --heatmap-empty-color. Undefined at step 0, where the empty color itself shows. */
export const shade = (level: number, steps: number, color: string) =>
  level ? `color-mix(in srgb, ${color} ${Math.round((level / (steps - 1)) * 100)}%, var(--heatmap-empty-color))` : undefined;

/** Average per period weighted by cohort size, over the cohorts that have reached it. Null when none has. */
export function weightedAverages(cohorts: { size: number; values: (number | null)[] }[]): (number | null)[] {
  return Array.from({ length: Math.max(0, ...cohorts.map((c) => c.values.length)) }, (_, i) => {
    const reached = cohorts.filter((c) => c.values[i] != null);
    const people = reached.reduce((s, c) => s + c.size, 0);
    return people > 0 ? reached.reduce((s, c) => s + c.values[i]! * c.size, 0) / people : null;
  });
}
