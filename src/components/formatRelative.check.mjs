// Run: node src/components/formatRelative.check.mjs
import { formatCompact } from "./formatRelative.ts";
import { englishLabels } from "./labels.ts";

const now = new Date("2026-06-15T12:00:00Z");
const ago = (s) => new Date(now.getTime() - s * 1000);
const cases = [[10, "now"], [300, "5m"], [3 * 3600, "3h"], [86400, "1d"], [15 * 86400, "2w"], [62 * 86400, "2mo"], [400 * 86400, "1y"], [-3 * 3600, "3h"]];
for (const [s, want] of cases) {
  const got = formatCompact(ago(s), now, englishLabels.compactTime);
  if (got !== want) throw new Error(`${s}s: got ${got}, want ${want}`);
}
console.log("formatRelative ok");
