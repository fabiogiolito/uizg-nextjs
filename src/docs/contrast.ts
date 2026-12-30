/** WCAG 2 contrast for the theme editor. Colors come in as the hex the browser resolved (see resolveToken). */

const channel = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Contrast ratio of two opaque hex colors, 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** The minimum for normal text (WCAG 1.4.3, AA). */
export const MIN_CONTRAST = 4.5;

/** A color that is read against one or more backgrounds. `token` is the one to edit to fix it. */
export type ContrastPair = { label: string; token: string; fg: string; on: string[] };
const PAGE = ["--color-bg", "--color-surface"];
export const CONTRAST_PAIRS: ContrastPair[] = [
  { label: "Text", token: "--color-text", fg: "--color-text", on: PAGE },
  { label: "Muted text", token: "--color-text-muted", fg: "--color-text-muted", on: PAGE },
  { label: "Subtle text", token: "--color-text-subtle", fg: "--color-text-subtle", on: PAGE },
  { label: "Primary text", token: "--color-primary", fg: "--color-primary-text", on: PAGE },
  { label: "Primary button label", token: "--color-primary", fg: "--color-primary-contrast", on: ["--color-primary"] },
  { label: "Success text", token: "--color-success", fg: "--color-success", on: PAGE },
  { label: "Success button label", token: "--color-success", fg: "--color-success-contrast", on: ["--color-success"] },
  { label: "Warning text", token: "--color-warning", fg: "--color-warning", on: PAGE },
  { label: "Warning button label", token: "--color-warning", fg: "--color-warning-contrast", on: ["--color-warning"] },
  { label: "Danger text", token: "--color-danger", fg: "--color-danger", on: PAGE },
  { label: "Danger button label", token: "--color-danger", fg: "--color-danger-contrast", on: ["--color-danger"] },
];

export type ContrastIssue = ContrastPair & { ratio: number; fgHex: string; bg: string; bgHex: string };

/** The pairs that fall under the minimum, each on the background it reads worst against. Unresolved colors are skipped. */
export function contrastIssues(hexOf: (token: string) => string | null, pairs = CONTRAST_PAIRS): ContrastIssue[] {
  return pairs.flatMap((pair) => {
    const fgHex = hexOf(pair.fg);
    if (!fgHex) return [];
    const worst = pair.on
      .flatMap((bg) => { const bgHex = hexOf(bg); return bgHex ? [{ ...pair, ratio: contrastRatio(fgHex, bgHex), fgHex, bg, bgHex }] : []; })
      .sort((a, b) => a.ratio - b.ratio)[0];
    return worst && worst.ratio < MIN_CONTRAST ? [worst] : [];
  });
}

/** Rounded down, so 4.47 never reads as a passing 4.5. */
export const formatRatio = (ratio: number) => `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1`;
