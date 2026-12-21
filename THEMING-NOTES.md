# Theming: variables that don't exist yet

Found while building the theme editor (`src/docs/ThemePanel.tsx`). Each one is a value that is hardcoded today, so a theme can't change it.

## Color
- **Neutral saturation**: the neutrals use a fixed saturation of `12` (`hsl(from var(--color-bg) h 12 …)`). Add `--neutral-saturation` so a theme can go fully gray (0) or more tinted.
- **Neutral contrast**: the lightness steps (3, 6, 12, 22, 40, 65, 92) are hardcoded twice, once for light and once for dark. Add `--neutral-contrast` (a multiplier) for softer or crisper themes.
- **Hover shift**: accent hovers are always `l - 8`. Add `--hover-lightness`.
- **Soft tint strength**: `--color-primary-soft` mixes 10%, its hover 16%. Add `--soft-mix`.
- **Panel color in dark mode** is derived inline (`l + 5`). It could use the neutral contrast token.
- **Modal backdrop**: `hsl(0 0% 0% / 0.4)` in components.css. Add `--color-backdrop`.
- **Selected and nav accent**: selected list items always use primary-soft. Add `--color-selected` so a theme can use neutral selection with a colored primary action.
- **Primary action style**: "fill + primary" is a convention written in the docs, not a token. Themes like the reference ("Primary action: Neutral") need `--color-action` (defaults to primary) that fill buttons read.

## Typography
- **Heading font**: display and title use `--font-primary`. Add `--font-heading` (defaults to primary) so you can pair a serif heading with a sans body.
- **Heading weight and tracking**: display and title share `--font-weight-bold` and `--letter-spacing-tight`. Add `--heading-weight` and `--heading-letter-spacing`.
- **Type scale ratio**: the sizes use fixed multipliers (0.72, 0.86, 1.15, 1.5, 2.25). Add `--type-scale` to make the jumps tighter or more dramatic.
- **Label case**: `.text--label` and list headings are always uppercase. Add `--label-transform` (uppercase or none).

## Shape and depth
- **Shadow color and strength**: the shadows hardcode `hsl(0 0% 0% / 0.06 … 0.12)`. Add `--shadow-color` and `--shadow-strength` so one slider controls depth. The Brutal preset has to rewrite all three shadows by hand.
- **Focus ring width and offset**: `3px` lives inside `--focus-ring`. Add `--focus-ring-width`.
- **Control radius vs. container radius**: buttons and inputs use `--radius`, cards use `--radius-lg` (×1.67). Some themes want pill buttons with square cards. Add `--control-radius` and `--container-radius` (default to the current values).
- **Radius scale ratio**: the 0.67 and 1.67 multipliers are fixed. Add `--radius-scale`.

## Density and motion
- **Density**: `--space-unit` scales gaps and padding, but `--control-height` is `space-8` while checkbox and switch sizes are fixed px. A single `--density` (or deriving `--checkbox-size` from the font size, as `--icon-size` now is) would let "Compact" shrink everything together.
- **Motion character**: only one easing. Add `--easing-enter` and `--easing-exit` (or a spring) for "Snappy" vs. "Smooth".
- **Scale-in amount** for checkbox and radio marks (`scale(0.6)`, `scale(0.5)`) is fixed. Fine for now; only matters for very expressive themes.

## Editor follow-ups
- High-level "character" controls (one knob for density, roundness, contrast) that write several tokens at once.
- Dark-mode-only overrides: the editor only edits the light `:root` values. The dark block of tokens.css isn't editable yet.
- Import a theme from a pasted tokens.css.
