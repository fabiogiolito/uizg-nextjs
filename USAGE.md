# Using uizg in another Next.js project

The package ships TypeScript source, not a build. Next.js compiles it through `transpilePackages`.

## 1. Install from this folder

```sh
npm install ../uizg-nextjs
```

npm creates a symlink in `node_modules/uizg`, so edits here show up in the other project on the next reload. Don't run `npm install` inside the consumer's copy; keep doing dependency and component work in this repo.

## 2. next.config.ts in the consumer

```ts
import type { NextConfig } from "next";
import path from "node:path";

const config: NextConfig = {
  transpilePackages: ["uizg"],
  // Turbopack only resolves files inside its root. The linked package lives in a sibling folder,
  // so the root has to be the parent of both projects.
  turbopack: { root: path.join(__dirname, "..") },
};
export default config;
```

Verified with Next 16.3.4: the linked source compiles, the CSS loads, and stateful components render without a duplicate React.

## 3. Styles and fonts

In the consumer's global CSS, in this order:

```css
@import "uizg/tokens.css";
@import "uizg/styles.css";
```

Tokens expect the Inter and IBM Plex Mono variables that `src/app/layout.tsx` sets here with `next/font`. Copy those two `next/font` lines into the consumer's root layout and put the same class on `<html>`. The components CSS includes the base reset (box-sizing, body margin, font smoothing), so the consumer needs no Tailwind or other reset.

### Only the CSS you need

`uizg/styles.css` has every component. To load less, ask for the ones you use:

```sh
node node_modules/uizg/src/styles/css-files.mjs Button Select
```

It prints the imports, dependencies included. Put them in the global CSS in place of `uizg/styles.css`, after `uizg/tokens.css`. [CSS-FILES.md](CSS-FILES.md) lists the files of every component; the command is safer, because it also covers rules that apply only when two of your components meet.

- **Keep the printed order.** Some files override others at equal specificity.
- **Files don't import what they depend on**, or a shared file could load twice and win over rules that should beat it. Run the command again when you start using another component.
- **Content you pass in counts.** For a Badge inside a Card, ask for both.
- **Prefer one list for the whole app.** To split by page, put the shared files and everything the layout uses in the root layout's CSS, and in a page's CSS only files the layout doesn't load. Next.js can keep a page's CSS after navigation, so loading `button.css` again could override rules that should win. Check those pages by eye, also after navigating between them.
- **Two files to add yourself:** `uizg/styles/layout.css` if you use the classes `.stack`, `.row` or `.grow`, placed before `divider.css`, and `uizg/styles/touch-mode.css`, always last, if you use [touch mode](#touch-mode). The full order is in `src/styles/components.css`.

## 4. Import components

```tsx
import { Board, BoardColumn, BoardItem, SideNav, Split } from "uizg";
```

## Prop names

Every component uses these names with one meaning:

| Prop | Means |
|---|---|
| `icon` / `trailingIcon` | An icon at the start or end |
| `leading` / `trailing` | Any content at the start or end inside the component (an Avatar, a Badge, a shortcut, a unit). Plain text in an Input is muted |
| `prepend` / `append` | A boxed addon joined to a field, with a border between ("https://", ".com") |
| `unit` | The unit of a number ("kg", "GB") |
| `actions` | Buttons for the component |
| `description` / `hint` | Secondary text under a title / help text under a field or meter |

## Localization

Every text the components write themselves (button names, placeholders, empty states, what screen readers hear) is in English until you wrap the app in a `LocaleProvider`. European Portuguese comes with the package, as its own import so it isn't bundled when you don't use it. The labels include functions, which can't be passed from a server component, so the provider goes in a "use client" file:

```tsx
// app/locale.tsx
"use client";
import { LocaleProvider } from "uizg";
import { ptPT } from "uizg/locales/pt-PT";

export function Locale({ children }: { children: React.ReactNode }) {
  return <LocaleProvider locale="pt-PT" labels={ptPT}>{children}</LocaleProvider>;
}
```

Wrap `{children}` with it in the root layout, and set `<html lang="pt-PT">`. `Toaster` and `Confirmer` go inside it too.

- **What wins**: the component's own prop, then the nearest provider, then the English default. Without a provider nothing changes.
- **`locale`** is used for dates, numbers, sorting, country names in PhoneInput and the first day of the week, in every component. Portugal starts on Monday; browsers' own data says Sunday, so `locale="pt-PT"` on a Calendar without a provider still starts on Sunday, as before. `weekStartsOn` overrides both.
- **`labels`** takes any part of `Labels`, and the rest stays as it was, so `labels={{ close: "Done" }}` is fine and providers can be nested. Labels with values are functions: ``selectedCount: (n) => (n === 1 ? "1 choice" : `${n} choices`)``.
- **Another language**: write an object typed `Required<Labels>`; TypeScript lists what is missing. `src/components/locales/pt-PT.ts` is the model.
- **Your own components**: `useLabels()` and `useLocale()`.
- **New texts in uizg itself** go in `labels.ts` and every file in `locales/`. `node src/components/labels.check.mjs` fails when a component has a hardcoded one.

The Localization page of the docs site shows most components in Portuguese.

## Long lists

InfiniteScroll loads more as you scroll, but every loaded item stays in the page. That's fine for hundreds and usually for a few thousand simple rows. If scrolling gets slow:

1. Add `content-visibility: auto; contain-intrinsic-size: auto 56px;` (your row height) to the rows. The browser skips laying out and painting rows that are off screen. It's one CSS rule, and find-in-page and screen readers keep working.
2. Past roughly 10,000 rows, or rows that are expensive to render, virtualize: only the visible rows exist in the DOM. Use `@tanstack/react-virtual` around a List or Table; uizg doesn't wrap it, because it needs fixed or measured row heights and owns the scrolling.

## Theming

Override tokens on `:root` after importing `uizg/tokens.css`. Every token below follows an older one until you set it, so leaving them out changes nothing.

### Headings

`--font-heading` (default `--font-primary`) and `--heading-weight` (default `--font-weight-bold`) style display and title Text, and TextPair titles at `lg` and `title`, which covers Modal and Drawer headers. `--heading-letter-spacing` (default `--letter-spacing-tight`) is the tracking of the two large sizes.

```css
:root {
  --font-heading: var(--font-fraunces), Georgia, serif;
  --heading-weight: 500;
  --heading-letter-spacing: 0;
}
```

### Field borders

`--field-border-color` (default `--color-border`) outlines Input, Textarea, Select, Composer, OneTimeCodeInput and everything built on them; `--field-border-color-hover` (default `--color-border-strong`) is its hover. The default is faint on purpose. For the 3:1 that WCAG 1.4.11 asks of field outlines, use a mid gray in both modes:

```css
:root {
  --field-border-color: light-dark(hsl(50 6% 54%), hsl(50 6% 46%));
  --field-border-color-hover: var(--color-text-muted);
}
```

### Focus ring

The default is a soft 3px ring in the focus color at 30%. `--focus-ring-width`, `--focus-ring-offset` and `--focus-ring-color` change its parts. The opaque variant, a solid ring set off from the element, reads on any background, including tinted ones:

```css
:root {
  --focus-ring-color: var(--color-primary-text);
  --focus-ring-width: 2px;
  --focus-ring-offset: 2px;
}
```

Replacing the whole `--focus-ring` still works. To use the ring in your own CSS with an offset, write `box-shadow: var(--focus-ring-gap), var(--focus-ring)`.

### Corners

`--radius` still sets everything. To separate them, `--control-radius` (default `--radius`) is for buttons, fields, tabs, tokens and calendar days, and `--container-radius` (default `--radius-lg`) for cards, dialogs, panels, tables and drop zones. Menus stay concentric around their items, and multi-line fields never turn into pills.

```css
:root {
  --control-radius: 9999px; /* pill buttons and fields */
  --container-radius: 0px;  /* square cards; keep the unit, since it is used in calculations */
}
```

These two resolve on `:root`. If you change `--radius` on just one part of a page, set `--control-radius` there too.

When corners are rounder than the side padding, the padding grows with them, so pills don't look cramped. `--radius-padding-factor` (0.75) sets how much: 0 is off, 1 matches the corner. A fixed `--button-h-padding` or `--input-h-padding` stays as you set it. The growth resolves on `:root` too, so it follows the root's radius.

### Shadows

`--shadow-color` (black by default) colors all three shadows, and `--shadow-strength` (1) scales their opacity, so warm or deeper shadows don't need the three rewritten. In dark mode shadows are thin outlines and ignore both.

```css
:root {
  --shadow-color: hsl(28 60% 25%);
  --shadow-strength: 1.5;
}
```

### Contrast check

The theme editor on the docs site warns when text, muted text, subtle text or an accent (primary, success, warning, danger, both as text and under its own label) falls under 4.5:1, WCAG's minimum for normal text. It checks the mode you are viewing, so switch modes to check both. It is a warning only. The default theme shows some too (subtle text, success, warning and danger as text, and just barely the primary button label); darken those tokens if you need AA everywhere.

## Touch mode

Off by default. Turn it on with one attribute on `<html>`; it needs no extra import:

```tsx
<html lang="en" data-touch="auto">
```

It only applies on touch screens (`@media (pointer: coarse)`), so a laptop with a mouse looks the same as before. There:

- Default-size controls are 44px tall (`--control-height`, or your own value if it's larger), and `lg` ones 51px. Calendar days grow too, as far as the screen allows, and so do the rows of menus, lists and trees.
- `size="sm"`, `size="xs"` and icon-only buttons (close, remove, calendar arrows, reaction chips) keep their look and get an invisible hit area of 44px. Next to another control the area only grows up and down, so taps don't land on the neighbour. Small Inputs do the same; so do small Selects where the browser supports styling them (`appearance: base-select`). Where it doesn't, a small Select stays as tall as it looks.
- Text inside fields is at least 16px at every size, so iOS Safari doesn't zoom the page when one gets focus. The rest of the theme keeps its font size.
- A Toast's close button is always visible, since there is no hover.

`--touch-target` (44px) changes the size. Leave about 16px between stacked rows of small buttons so their areas don't overlap. Checkbox, Radio, Switch and Slider keep their size; give them a label, which is part of the target.

If you set `--control-height` yourself under `@media (pointer: coarse)`, replace that with the attribute: your rule also makes small controls bigger.

## Layers

What sits on top of what, lowest first:

1. The page
2. Sticky bars: Navbar, BottomBar
3. Non-modal Modal and Drawer (`modal={false}`)
4. Hover cards, popovers, menus, tooltips
5. Modal dialogs: Modal, Drawer, ConfirmDialog, ImageViewer, Tour, the newest on top
6. Toasts, always on top

The `--z-*` tokens order 3, 4 and toasts on the page. Modal dialogs are in the browser's top layer, above any z-index, so the Toaster moves into the open dialog to stay above it. There is nothing to set up: mount one `Toaster` near the root.

Bottom toasts stay above a `BottomBar`. For your own bar at the bottom of the window, tell them its height:

```css
:root { --toast-bottom-offset: calc(56px + env(safe-area-inset-bottom)); }
```

`env(safe-area-inset-bottom)` is 0 until the app's root layout exports `viewport = { viewportFit: "cover" }`. BottomBar needs that too.

## Changing a component

Edit it here, check it on the docs site, and the consumer picks it up. Its CSS is in `src/styles/components/<name>.css`; a new component gets a file there and a line in `src/styles/components.css`, at the place in the order where its rules should apply. After any change to CSS, class names or imports, run `node src/styles/css-files.mjs --write` and review the diff of `CSS-FILES.md`; without `--write` it only checks. Bump `version` in package.json when a change is worth noting. If you ever need a copy that doesn't follow this folder, `npm pack` here and install the tarball instead of the path.

## Changes

### 0.12.0
- New `--font-heading`, `--heading-weight` and `--heading-letter-spacing`: a font, weight and tracking for display and title Text and large TextPair titles, apart from the body. They follow `--font-primary`, `--font-weight-bold` and `--letter-spacing-tight` until set.
- New `--field-border-color` and `--field-border-color-hover`: the outline of Input, Textarea, Select, Composer and OneTimeCodeInput, apart from every other border. They follow `--color-border` and `--color-border-strong` until set; "Field borders" above has a 3:1 value.
- The focus ring is split into `--focus-ring-width`, `--focus-ring-offset` and `--focus-ring-color`. `--focus-ring` is built from them and looks the same by default; "Focus ring" above has the opaque variant.
- New `--control-radius` and `--container-radius`: corners of controls apart from those of cards and panels, e.g. pill buttons with square cards. They follow `--radius` and `--radius-lg` until set. If you override `--radius` on part of a page rather than on `:root`, add `--control-radius` there.
- Side padding grows with round corners: buttons, fields, badges, tokens, menu rows and, at half strength, cards and other containers. The default theme is unchanged; `--radius-padding-factor: 0` restores the old padding. New `--card-h-padding`: the side padding of cards, dialogs, popovers and toasts. Multi-line and token fields now keep the corners of a one-line field.
- New `--shadow-color` and `--shadow-strength`: tint or deepen `--shadow-sm`, `--shadow` and `--shadow-lg` together. Same shadows by default.
- Docs theme editor: warns about color pairs under 4.5:1, in a list at the top and beside the token that causes them. Self-check: `node src/docs/contrast.check.mjs`.
- New touch mode, off by default: `<html data-touch="auto">` makes controls 44px tall on touch screens and gives small and icon-only buttons a 44px hit area without changing their look. `--touch-target` sets the size. See "Touch mode" above.
- Touch mode also keeps the text in fields at 16px or more, so iOS Safari doesn't zoom in on focus; `--font-size-base` no longer has to be raised for that.
- `ToggleButton` with `variant="fill"` is a raised button while off, instead of a gray one that looked disabled.
- `Input type="search"` (and FilterBar's search) draws the clear button as an x icon in the theme's colors instead of the browser's blue one. Browsers that show no clear button stay without one.
- Tabs that don't fit scroll sideways inside their row instead of widening the page, and the selected tab scrolls into view.
- New `LocaleProvider`: sets the `locale` and the built-in texts (`labels`) of every component inside it. A component's own prop wins over the provider, and the provider over the English default; without a provider everything reads as before. `useLabels()` and `useLocale()` read it in your own components, `Labels` types every text and `englishLabels` has the defaults. Labels with values in them are functions, so word order and plurals can change. See [Localization](#localization).
- European Portuguese texts: `import { ptPT } from "uizg/locales/pt-PT"`, a separate entry, including the search words of EmojiPicker.
- Self-check for hardcoded texts: `node src/components/labels.check.mjs`.
- New Localization page on the docs site, with most components inside the pt-PT provider.
- The provider's `locale` is the default for every component with a `locale` prop, and for the numbers and dates of the ones without (charts, StatTile, Table sorting, Pagination, Chat, NumberInput's decimal comma). It also sets the first day of the week, and PhoneInput lists, sorts and searches countries by their name in that locale.
- Token `removeLabel` and Modal / Drawer `closeLabel` name their × button ("Remove Ada" rather than "Remove").
- Toast: the screen reader announcement no longer adds a second full stop after a title that ends in one ("Menu saved..").
- `Marquee` `orientation="vertical"`: a column that fills the height of its container (give that a height), with `direction` "up" (default) or "down" and `speed` in the same px per second. Images and videos take the full width and keep their proportions.
- `Marquee` `gap`: space between items and at the loop seam, in px or any CSS length; `--marquee-gap` by default as before.
- `Marquee` `fade`: fades the items at both edges over `--marquee-fade`. Rows keep the fade they already had, `fade={false}` turns it off; columns have none until you set it.
- `Marquee` `paused`: stops the motion and the videos inside, for a page-level "Pause motion" button (WCAG 2.2.2).
- `Marquee` videos: autoplay ones are muted and also play in the copies. Every video stops while it is off screen, while the marquee is `paused` and under reduced motion, then resumes.
- `Marquee` measures its items to a fraction of a pixel, so the loop no longer shifts slightly each time it starts again.
- `Carousel` `paused`: holds autoplay from outside, like its stop button does.
- `Carousel` `loop="seamless"`: next on the last slide keeps moving forward into the first, and previous the other way, with buttons, keys, dots, drag, swipe and autoplay. `loop` (true) still scrolls all the way back.
- Reordering works with a finger: SortableList, DocumentTabs, AttachmentList and `useSortable` use pointer events instead of the browser's drag and drop. A grip drags right away, a whole item after a short hold. The item follows the pointer, the list scrolls near its edges, Escape puts the order back, and moves are announced in all three. Dragging a tab or attachment into another app no longer pastes its name. New `SortableList moveButtons` gives renderItem Move up / Move down buttons to place; `useSortable` also returns `handleProps(id)`, `move(id, delta)` and `announcement`. Self-check: `node src/components/sortable.check.mjs`.
- NumberInput `focusableStepper`: the − and + buttons join the tab order, keep focus at min and max, and announce the value they set. `itemLabel="Chicken bowl"` names them "Add one Chicken bowl" / "Remove one Chicken bowl" and the field "Quantity of Chicken bowl".
- New `QuantityStepper`: an "Add" button at 0, then − 2 + in the same space, for product lists (`itemLabel`, `value`, `onValueChange`, `max`, `size`, `block`). `--quantity-stepper-width` sets its width.
- New `BottomBar`: a sticky bar at the bottom of a phone screen with a summary (`children`) and `actions`. Shows up to 640px wide by default, or `show="always"`. It clears the home indicator once the app exports `viewport = { viewportFit: "cover" }`, and publishes its height as `--bottom-bar-height` on `<html>`, so focused fields scroll clear of it.
- Toasts show above open dialogs (Modal, Drawer, ConfirmDialog, ImageViewer, Tour), where they can be clicked and are announced; before, they were behind the backdrop. They stay above a `BottomBar`, and `--toast-bottom-offset` keeps them above a bar of your own. See "Layers" above.
- Docs: a "Product card" recipe to copy, built from Card, TextPair, Badge, Text and QuantityStepper. The Roastery sample screen uses it, and Fernhill's cart uses `focusableStepper` and `itemLabel`.
- `Button` with `href` accepts `target`, `rel` and `download` in its types; they already reached the link.
- Every component's props type is exported (`BadgeProps`, `ButtonProps`, `CardProps`, `InputProps`, `ModalProps`…), and so are the helper types `AxisProps`, `DropdownTriggerProps`, `ContextMenuTriggerProps`, `CollapsibleTriggerProps`, `SegmentedItem`, `TabItem`, `ToastColor`, `ToastMode`, `Presence`, `ActivityActor`, `ChatAction` and `TokenRenderHelpers`. Self-check: `node src/components/index.check.mjs`.
- `Button` `focusableWhenDisabled`: with `disabled`, the button keeps focus and stays in the tab order, is announced as disabled and does nothing, e.g. a "Move up" button once its item reaches the top. ToggleButton and CopyButton take it too.
- `Dropdown` `triggerRef`: a ref to the trigger button, the built-in one or your own `trigger`, e.g. to return focus to it after removing a filter.
- `Modal` and `Drawer` `preventClose`: while true, Escape, the backdrop, the X and the phone's back gesture do nothing, e.g. while saving. `dismissible={false}` still blocks only the backdrop.
- `Modal` and `Drawer` `returnFocus`: where focus goes after closing when the button that opened it is gone or disabled. The opener has to disappear in the same update that closes the dialog; with server data, `startTransition(() => { setOpen(false); router.refresh(); })`. A heading used as the target needs `tabIndex={-1}`.
- `Card` `titleAs`: the tag of the title, "h3" by default, to fit the page's heading levels. `titleSize` still controls the look.
- **Look change:** on horizontal `BarChart`s, category names longer than a third of the chart's width end in "…" instead of running out of the chart. The tooltip shows the full name and wraps; the data table and screen reader summary keep it too. Charts whose names fit look the same.
- Charts: `axisFormatter` and `tooltipFormatter` format the axis labels and the tooltip apart from `formatter`, which they follow by default, e.g. "1000 €" on the axis and "1000,00 €" in the tooltip. DonutChart and FunnelChart take `tooltipFormatter`; ScatterChart also has `xAxisFormatter` and `xTooltipFormatter`.
- `Table` `layout="auto"`: the table fills its container, the browser sizes the columns and text wraps, for read-only data. A column's numeric `width` is then a preferred width and `width: "auto"` is as narrow as its content. `resizable`, `fill`, `flex`, `minWidth` and `sticky` need pixel widths, so they have no effect with it.
- `Table` `sort`, `onSortChange` and `sortHref`: sorting an app or a URL can control. With `sort` the rows show in the order you give them; `onSortChange` makes the header labels buttons and `sortHref={(key, dir) => url}` makes them links, so sorting can happen on the server. A column's `sortable: false` removes its sort controls. New type `TableSort`. Self-check: `node src/components/tableSort.check.mjs`.
- `Table` `stack`: rows become cards, with the column name beside each value, while the table is under 640px wide. It goes by the table's own width, so it also works in a side panel. A column's `secondary` makes its value smaller and muted in cards, and `secondary: "hide"` leaves it out.
- `Table` `printable`: prints the whole table at the width of the page, black on white, with the header on every page, rows kept whole and the footer once at the end. A `stack` table prints as a table. A parent with a fixed height or its own scrolling can still cut it off, so release that parent in your print styles. Safari can't repeat a header or keep table rows whole, so there the header prints once and a tall row can split.
- **Input widths size the whole box.** `width`, `minWidth`, `maxWidth` and their `inlineSize` forms in `style` now set the visible field, padding, icons and addons included; before, they set only the text inside it. Fields that already had a width that way get narrower: add about 26px, plus icons and addons, to keep their size. The rest of `style` still goes to the `<input>`, and `containerStyle` wins. Also in NumberInput, PasswordInput and Autocomplete.
- Checkbox `size="lg"`: a 22px box with a larger label. `strikeWhenChecked` strikes the label through and mutes it while checked, for checklists.
- Autocomplete `freeText`: takes any text, with the options as suggestions. Enter or leaving the field accepts it as `{ value: text, label: text }`, or as the option with exactly that label; Enter submits the form unless an arrow key highlighted a suggestion. Every Autocomplete now ignores the Enter that confirms an IME entry.
- Calendar, DatePicker and DateRangePicker: `isDateDisabled` may return a string, the reason a day is unavailable. It shows on hover, keyboard focus and tap, and screen readers read it. It is now also called for days outside `min` and `max`, to get their reason. New `today` prop sets the marked day, the starting month and what presets count from (`range(today)`), and `todayIn("Europe/Lisbon")` gives the current day of a time zone, for `today` and `min`.
- DatePicker `editable`: a text input with a calendar button. Dates are typed in the locale's order with any separator, digits only, without a year or year first, and with a time after them with `time`. `onChange` is then `(date | null, { validity, message })`: a rejected entry gives null, its text stays, and `message` is a localized sentence for Field's `hint`. `required` works in native forms, which don't submit a rejected date. `name`, with or without `editable`, submits `2027-12-31` or `2027-12-31T14:30` in local time. New types `DateDetails` and `DateValidity`; new tokens `--date-picker-input-width` and `--date-picker-input-width-time`.
- DateRangePicker `editable`: two inputs, start and end, typed and checked like DatePicker's, with the calendar and presets behind a button. Either end can be empty, so the value is `{ start: Date | null, end: Date | null }`, and `onChange` also gets `{ start, end }`, each with `validity` and `message`. A start after the end rejects the one edited last (`"out-of-order"`), and fixing either one checks both again. `errors` shows a message under one end, `startName` and `endName` submit them. New types `PartialDateRange` and `DateRangeDetails`; new token `--date-range-picker-input-width`.
- Calendar with a `defaultMonth` that doesn't show the selected day or today starts keyboard focus on that date instead of losing it.
- CSS per component: `uizg/styles/<name>.css`, for apps that don't want all of `uizg/styles.css`, which is unchanged. `node node_modules/uizg/src/styles/css-files.mjs Button Select` prints the imports, and [CSS-FILES.md](CSS-FILES.md) lists them for every component. See "Only the CSS you need" above.

### 0.11.0
- New `ImageCropper`: crop a photo before uploading it. The image pans and zooms (drag, wheel, pinch, slider, keys) under a frame it always fills; `aspect` takes a ratio or "free" for a frame with handles, `shape="round"` is for avatars, `rotatable` adds a 90° button. `onChange` gives the crop in source-image pixels, and the new `cropImage(src, area, { type, quality, size })` turns it into a Blob. AvatarInput `crop` adds it as a step after picking a file. Tokens: `--image-cropper-height`, `-padding`, `-bg`, `-overlay`, `-line`. Self-check: `node src/docs/crop.check.mjs`.
- DropZone `title` with children: the text shown while files are dragged over (still "Drop to attach" by default).
- New `Timeline`: items as bars on a date axis (a roadmap, a production plan, booking lanes), with collapsible `groups`, milestones, `progress`, done and late states, and `dependsOn` arrows. With `onChange`, bars move and resize by dragging (press and hold on touch) or with Alt+Left / Alt+Right and Shift, and push the items that depend on them. `view` is "week", "3weeks" or "month". The cascade is exported as `shiftDependents(items, changedId)` (self-check: `node src/components/timelineSchedule.check.mjs`). Tokens: `--timeline-*`.
- New `SortableList`: a vertical list of items you render, reordered by dragging or with Alt+Up / Alt+Down, with an optional grip (`handle` and `handleProps`) and moves announced to screen readers. `--sortable-list-gap`.
- New `useSortable` hook: the drag and Alt+Arrow reordering behind SortableList, DocumentTabs and AttachmentList, for your own horizontal or vertical lists.
- New `HeatmapTable`: a table of numbers with each cell shaded by its value, for any `rows` (`{ label, values, size? }[]`) by `columns` (labels, or a function naming each), such as activity by weekday and hour or sales by region and month. `formatter` for currency or units, `highlight` picks out rows (each in its own color) and a column, `scale="column"` shades each column on its own, `showAverage` adds an average row. For retention, give rows a `size` and set `valueAs="percentOfSize"`: a size column shows and the average is weighted by it. Tooltip and arrow keys per cell, sticky label and size columns; `--heatmap-table-gap`, `--heatmap-table-cell-width`, `--heatmap-table-cell-height`. Self-check: `node src/components/heatmapTable.check.mjs`.
- New `FunnelChart`: `steps` (`{ label, value, color? }[]`) as tapered bars, `orientation` "horizontal" or "vertical", each with its value and conversion from the first and previous step ("62% · −18%"); `showValues` and `showConversion` turn those off.
- New `ScatterChart`: `series` of `{ x, y, label?, size? }` points on two value axes with `xLabel` / `yLabel`, bubbles from `size` (`sizeLabel`), `showTrend` for a least-squares line per series, arrow keys between points and a legend that shows and hides series. Tokens: `--scatter-bubble-opacity`, `--scatter-trend-opacity`.
- Icon-only `CopyButton` has a tooltip ("Copy", then "Copied" for a moment after a click). `Tooltip` takes `open` to show it regardless of hover.
- `Chat` takes rows of your own UI between messages: put `{ id, row, time? }` items in `messages` (exported type `ChatRow`).
- `TitleBar` `trafficLights="show"` draws the macOS red, yellow and green buttons; `true` still only leaves room for the real ones.
- New `--color-primary-text`: the primary with its lightness clamped so it always reads on the page (darker in light mode, lighter in dark mode). Links, selected rows, badges and other primary-colored text use it, and `--color-primary-soft` tints are mixed from it, so a very dark primary stays readable in dark mode. Primary buttons (outline, flat, ghost, pressed toggles), badges and banners use it for their text, borders and see-through tints too.
- SideNav exposes `--side-nav-inset`, where row content starts, for lining up your own content in the nav.
- `AvatarInput` and `EmojiInput` show the pencil badge only on hover or focus once a picture or emoji is set; the plus badge on an empty one stays.
- SideNav's side padding is halved (`--space-2`), so the title sits as far from the left edge as from the top.
- SideNav keeps one keyline: lists anywhere in its body and Trees start at the same edge, and a text title in the header starts on the icon line.
- Counters inside buttons and list items (`--badge-in-button-height`) are smaller: one line of xs text plus a little padding.
- `Tree` takes `togglePosition`: the chevron now sits after the label by default (`"end"`), so icons line up with nearby nav items; `"start"` keeps the classic file-tree look.
- `AppShell` without `header` drops the empty top bar (it still shows on narrow layouts for the menu button); with `inset` the panel then starts a frame's padding from the top.
- `Tree` takes `size` ("sm", "md", "lg") and is now `sm` by default, like List.
- Tabs have no space above the tab row any more, only below it for the underline.
- Filled block buttons center their content.
- `Banner`'s actions and dismiss button no longer make a one-line banner taller.
- A SideNav header inside an AppShell now lines up exactly with the shell header's bottom border.
- `RelativeTime` `compact`: the shortest form for dense lists, "now", "5m", "3h", "1d", "2w", "2mo", "1y", with the full date still in the tooltip.
- New `RelativeTime`: a `<time>` that reads "just now", "3 min ago", "yesterday" or "in 2 hours", then a short date after a week, and updates itself (one shared timer, paused while the page is hidden), with the full date in a tooltip. `locale`, `numeric`, `hideTooltip`. ActivityFeed and NotificationCenter use it, so their times now keep up with the clock. It replaces the `RelativeTime` ActivityFeed exported: `time` is now `date`, and `formatRelative` abbreviates minutes and gives a date after a week.
- New `PhoneInput`: a searchable country picker (flag, name, dial code) and a number field in one control. The value is E.164, numbers format as you type, a pasted `+` number picks its country, and `onChange` and the exported `phoneValidity` say when one is too short or too long, for Field's `error`. Self-check: `node src/docs/phone.check.mjs`. Suggestion options also take `trailing` and `keywords`.
- Composer `mentions` (also on Chat): suggestion menus at the caret, e.g. `[{ trigger: "@", items: people }, { trigger: "/", items: commands, onSelect: run }]`. `items` is an `Option[]` or a function, sync or async; picking inserts the trigger and label into the plain string value.
- Mentions show as tokens: in Composer a picked item is a chip that Backspace removes whole and the caret steps over (`token: false` on a trigger keeps it plain). `onSubmit` and Chat's `onSend` (third argument) pass the picked `mentions`, e.g. `["@Ada Lovelace"]`; set them as `mentions` on a ChatMessage, Message or Markdown to show Tokens in the sent text. Self-check: `node src/components/mentions.check.mjs`.
- New `Markdown`: renders a markdown string (an AI reply, a comment) with uizg elements, including while it streams in. HTML shows as text and only http(s) and mailto links work. Self-check: `node src/components/markdown.check.mjs`. CodeBlock's styles now ship in `uizg/styles.css`.
- New `EventCalendar`: events by month, week or day for scheduling and booking, with "+N more" popovers, side-by-side overlaps, a current-time line, `onEventClick` and `onSlotClick`, and arrow keys between days and slots. `onRangeSelect` creates events with their own start and end by dragging over slots or days (or Shift+Arrow and Enter), `renderEventPopover` with `openEventId` / `onOpenEventChange` shows details or a form in a popover on an event, and `renderEvent` draws custom event cards, with buttons and links if needed, from your own typed `data` (`CalendarEvent<T>`); `--event-calendar-*` tokens. The date helpers moved from Calendar to `dates.ts` (self-check: `node src/components/dates.check.mjs`).
- New `ConfirmDialog`: a small Modal that asks before doing something (`danger`, and `requireText` for a word to type first), plus `await confirm({ … })` from anywhere with one `<Confirmer />` mounted near the root. Modal takes `role="alertdialog"`.
- New `Tour`: onboarding steps that dim the page, cut out each step's `target` (a selector or ref) and anchor a panel to it, with Back, Next and Skip and the arrow keys. Tokens: `--tour-width`, `--tour-gap`, `--tour-backdrop`.
- TextPair `leading`: an icon or anything shorter than the pair now sits on the title's line instead of centering between the two lines; Avatars still match both lines.
- CircularProgress `children`: content in the middle instead of the value, e.g. an Icon, scaled with the size and in the circle's color.
- Sparkline `variant="bars"`. StatTile `trendPosition="end"` puts the sparkline beside the value on its baseline, `trendVariant` takes bars, and `trendColor` sets the sparkline's color apart from the delta's (`auto` keeps following it). Tokens: `--stat-tile-trend-width`, `--stat-tile-trend-height`.
- EventCalendar `weekends`: "shade" puts weekend days on the surface color, "hide" leaves them out of month and week view (arrow keys skip them). Uses the locale's weekend.
- New `DateAvatar`: a calendar-page tile (THU / 29) in Avatar's sizes and shapes, with `top` "weekday" or "month".
- Padded containers stay concentric with the controls inside at any `--radius` / `--space-unit`: `--card-radius` is now `min(--radius-lg, --radius + --card-padding)` and Card, Frame, Modal, Drawer, Popover and collapsible panels use it; Composer, Toast and TaskList cap the same way by their own padding. Attachment tiles keep their padding at large space units.
- Attachment: `uploading` on the data (true spins, 0–100 fills a ring over a dimmed local preview), `error` for a failed upload with `onRetry` (AttachmentList `onRetry`, Composer `onRetryAttachment`), and the remove button shows on hover or focus with a mouse, always on touch screens.
- New `AttachmentList`: a row of Attachments with `onRemove`, `onClick` and `onReorder` (drag, or Alt+Left / Alt+Right; Delete removes the focused item), and `layout` "wrap" or "scroll". Composer and Message use it; Composer gains `onReorderAttachments` and scrolls its attachments on one line.
- Docs theme editor: the globe button builds a theme from a website's CSS (its variables, then body, button, input, link and code styles) through `/api/site-theme`, which only fetches public http(s) addresses. Self-check: `node src/docs/siteTheme.check.mjs`.
- Removed `UsageMeter`: use Progress with `thresholds` and a Text row for the label and used / limit (see the Build minutes and Over the limit examples on the Progress page).
- `IconProvider`: wrap the app with `render={(name) => …}` to swap every icon, including chevrons, close buttons and checkmarks inside components, for another library such as Phosphor. Unmapped names stay Lucide; Select option icons stay Lucide.
- Avatar `shape="rounded"`: corners at 30% of the size, between circle and square; also on AvatarInput and EmojiInput.
- CircularProgress: progress as a circle at Avatar sizes (`xs` to `2xl`), with `showValue` in the middle, `thresholds`, `inverted` for one that starts full and empties (thresholds then apply at or below their mark) and an indeterminate spin; `--circular-progress-thickness`. Progress drops `shape="ring"`: use CircularProgress.
- Charts `annotations`: lines and shaded bands behind the data, on either axis. `{ y: 854, label: "avg 854" }` is a dashed line at a value, `{ x: "Nov 22" }` a line at a category (by name or position), and a second position (`x2`, `y2`) makes a band. Each takes `color` (semantic or any CSS color) and a `label` outside the plot; lines take `lineStyle`, bands `fade`, and `marker` puts an Avatar, an Icon or anything else on the line's end with the label as its tooltip. All are read out in the chart's summary. On BarChart, LineChart, AreaChart and ScatterChart (where `x` is a value). `--chart-annotation-opacity`. Self-check: `node src/components/chartAnnotations.check.mjs`.
- Charts `highlight`: one bar or point picked out by position or category with a small pill above it (`{ at: "18:00", label: "Best" }`). `xAxis="ends"` shows only the first and last labels. On BarChart, LineChart and AreaChart.
- Heatmap: a grid of cells shaded in `steps` of one `color`, like a contribution graph. Pass `{ date, value }[]` for a column per week with weekdays as rows, or `number[][]` with `rowLabels` / `columnLabels`. Tooltip and arrow keys per cell, a Less / More legend (`hideLegend`), and `--heatmap-cell-size`, `--heatmap-gap`, `--heatmap-radius`, `--heatmap-empty-color`.
- Progress `thresholds`: marks like `[{ at: 70, color: "warning" }, { at: 90, color: "danger" }]` color the fill (or filled segments) past each mark, with a small label under each one ("70%" by default, `label` to change it, `hideThresholdLabels` to hide them). A ring takes the color of the last mark reached.
- Gauge: a value on an open arc between `min` and `max` (0 to 100 by default), with tick marks (`ticks`, on by default), the value and `unit` in the center (or your own `center`), sizes, colors and `thresholds` to change color by value. A `meter` for screen readers; the fill eases to new values. Tokens: `--gauge-size-*`, `--gauge-thickness`, track and tick colors.
- InfiniteScroll: loads more as you near the end of a list (in the page or a scrolling container), with a loader, an end message and `threshold`. `onLoadMore` can return a promise. See "Long lists" for when to virtualize.
- Avatar `emoji` and `icon`: shown instead of initials when there is no image. New AvatarInput (a + on the avatar opens the file picker, shows the image at once and passes the File to `onChange` to upload) and EmojiInput (the same, choosing an emoji with EmojiPicker), for profile photos and project icons.
- Tilt: wraps anything (a Card, an image) and leans it toward the cursor in 3D on hover, easing back flat on leave. `intensity` sets the most it leans in degrees (default 8); `--tilt-perspective` sets the depth. Mouse only, and off with reduced motion.
- Reactions `pickerMode`: the add-reaction button now opens a pill of quick emojis by default ("quick"); "more" adds a + that opens the full EmojiPicker, and "full" opens the full picker at once. `defaultReactionEmojis` is now 👍 ❤️ 😂 🎉 😮 🚀.
- Feedback `size="xs"`: plain ghost buttons with no pill, sized like message actions. Message `feedback` / `onFeedback` and Chat `onFeedback` put it next to Copy on incoming messages; a given rating keeps the actions visible.
- Motion: new `--ease-snap` / `--ease-snap-duration` (200ms) for picking and toggling. Segmented options, pressed ToggleButtons, Feedback, tab indicators, document tabs, calendar days, switches, checkbox / radio / choice marks, steps dots and every chevron (List, Tree, Collapsible, Citations, Inspector) now snap. Hovers, panels and dialogs keep their easing.
- Feedback: thumbs up and down in a pill. The picked one grows to fill the pill and turns active; click it again to undo. `value` / `defaultValue` / `onValueChange` with "up", "down" or null.
- SideNav `callout`: content that stays above the footer while the middle scrolls, such as a usage meter or an upgrade card. Hidden while collapsed.
- ListSection `collapsible` (and `defaultExpanded`): clicking the title hides or shows its items, with a rotating chevron. A button in `trailing` keeps the heading height and lines up with the items' trailing icons. In SideNav, sections are spaced apart instead of divided, and headings hide when collapsed.
- AvatarGroup `variant="stack"` packs avatars into one avatar-sized square (diagonal for two, 2×2 for three or four, +N past that), `counter={false}` hides the +N, and xl / 2xl sizes. It has its own docs page.
- Tooltip: once one is showing, hovering another opens it at once and closes the first, so a toolbar of icon buttons only waits once.
- EmojiPicker: a searchable emoji grid in categories with quick picks, keyboard navigation and a curated default set (`emojiCategories`). Reactions' add-reaction button now opens it, with `emojis` as the quick row.
- Token: an avatar icon and the remove button are circles of the same size, each the same distance from the pill's top, bottom and side edges.
- MailCompose `variables`: an `Option[]` for email templates. The body stores `{{value}}` and shows a chip with the label; type `{` or use the new Insert variable button. `fillVariables(body, { name: "Ada" })` fills them in.
- MailCompose: a long body scrolls inside the card past `--mail-compose-body-max-height` (or `bodyMaxHeight`), with the actions always in view and a line above them while more text sits underneath.
- MailCompose `attachments`, with `onRemoveAttachment`, `onReorderAttachments`, `onRetryAttachment`, `onAttach`, `onFiles` and `accept` as in Composer: files between the body and the actions, an attach button and dropping files on the card.
- Textarea `mentions`: the same menus and chips as Composer, from the shared `useMentions`. Read the text with the new `onValueChange`. A mention's new `toText` sets what the value stores while the chip shows the label (also in Composer and Chat).
- MailCompose: an email draft card with From, To, Cc/Bcc rows of recipient tokens, subject and body as flat fields, readOnly, a prepend row and actions.
- CompareSlider: two versions of an image with a draggable divider, optional Before/After labels, keyboard and controlled value.
- BarChart `fill` widens the bars to fill each category's space instead of capping them at 24px.
- BarChart, LineChart and AreaChart `xAxis`, `yAxis` and `grid` (all on by default): set one to false to hide the bottom labels, the side labels or the gridlines; hidden labels give their room to the plot.
- Table `plain` (no frame or fills, a line under every row, edges flush with the text) and `spacious` (taller rows).
- Tabs hover like a ghost button: a fully rounded highlight that sits just above the underline.
- Carousel `hideDots`, and `buttonsPosition="sides"` to put previous and next on either side of the slides with the dots centred below.
- Banner `actionsPosition="bottom"` puts the actions under the text; a banner without a description centres its icon, title and actions.
- Breadcrumbs `separator` takes "slash" as well as "chevron" (default) or any node.
- Waveform `readOnly`: a picture of the audio rather than a seek bar, with no clicking, dragging or keys and every bar in the accent color.
- DonutChart `legendPosition` "bottom" | "right": right puts the chart on the left and stacks the legend beside it, with each slice's value.
- `VideoPlayer`: `muted`, `autoplay` (muted, plays while in view, off under reduced motion), and `hideSpeed`, `hidePip`, `hideFullscreen` and `hideTrack` (no control bar: click or Space/Enter to play, a restart button in the corner).
- Reactions: `size` "sm" | "md" (default md); sm uses xs chips and a smaller emoji.
- New `Marquee`, split out of Carousel: a seamless, continuously moving row with `speed` and `direction`, paused on hover and focus, copies hidden from assistive tech and no motion under reduced motion. Carousel drops `marquee`, `speed` and `direction`; its active dot now moves with the scroll, and with `autoplay` it fills over the interval like a story bar and pauses with it.
- Charts: BarChart, LineChart, AreaChart and DonutChart take `title` (also the accessible name), and `description` in a header above the plot, with `trailing` (any content: a figure, actions) at its top right; the legend sits below the plot at the bottom left; every legend uses square keys. DonutChart `gap` (default on) draws the space between slices as a surface-coloured stroke of one width along each edge, so thin slices keep an even gap.
- AppShell `inset`: nav and header sit on the surface and main becomes a raised, rounded panel inset by `--frame-padding`; Panes directly inside it run flush to the panel edges. Progress `segments`: the bar as that many separate pills, filled by value rounded to whole segments, for status meters.
- New `ToggleButton`: a Button that stays pressed (`aria-pressed`), controlled with `pressed`/`onPressedChange` or uncontrolled with `defaultPressed`, in every Button variant, color and size. TokenEditor's derived-tokens toggle and the docs' toolbar and sidebar toggles use it.
- New `Reactions`: emoji chips with counts (`reactions: { emoji, count, reacted?, users? }[]`), highlighted when you reacted, with a tooltip listing `users`; clicking one calls `onReact(emoji)` to toggle, and an add-reaction button opens a Popover picker (`emojis`, default `defaultReactionEmojis`; also exported alone as `ReactionPicker`). Message takes `reactions`, `onReact` and `reactionEmojis`, showing the chips below the content and the add button in the hover actions; `ChatMessage` takes `reactions`, and Chat adds `onReact(message, emoji)`, `hideReactions`, and `dateTitles` for a Divider titled Today, Yesterday, a weekday or a full date whenever the day changes (grouping restarts after it).
- New `ImageViewer`: image thumbnails (`size`, `aspect`) that open a lightbox; the image grows from its thumbnail and shrinks back on close, with arrows, Left/Right keys, swipe, an n / total counter and optional captions for a gallery.
- New `Carousel`: scrolls a row of any items with native scroll and snap, `perView` or a responsive `minItemWidth`, next/previous buttons, clickable dots, mouse drag with a throw, arrow keys, `loop`, `autoplay` with `interval` (pauses on hover and focus, off under reduced motion) and a controlled `index`/`onIndexChange`.
- New charts: `BarChart` (vertical or horizontal, grouped or `stacked`), `LineChart` (`curved`, `points`), `AreaChart` (single or `stacked`) and `DonutChart` (donut or pie, `centerValue`/`centerLabel`). Plain SVG that fills its container, with `data`, `index` and `series`, a `formatter`, a legend, a hover and keyboard tooltip, a hidden data table, and the `--chart-1` to `--chart-8` palette tokens.
- New `VideoPlayer`: a native video with custom controls (play, seek, time, volume, speed, captions, picture-in-picture, fullscreen) that fade while playing, keyboard shortcuts (Space/K, J/L, arrows, M, F, C) and a buffering Spinner.
- New `AudioPlayer`: play/pause, a `Waveform` scrubber, time, optional `speed` and `download`; compact enough for a voice message, and only one plays at a time.
- New `Waveform`: audio peaks as rounded bars with the played part in the accent color, seekable as a slider; takes `peaks` or decodes `src` into `bars`.
- New `TimePicker`: a time field you can type into ("930", "9:30pm") with a clock button that opens a list of times every `step` minutes; `hour12` defaults to the locale. The value is `"HH:mm"`. DatePicker takes `time` to pick a date and a time, with the same list beside the calendar.
- New `PasswordInput`: an Input with a show/hide button, an optional weak / fair / strong `strength` meter (built-in score or your own function; `passwordStrength` is exported) and a Caps Lock hint.
- New `OneTimeCodeInput`: boxes for a verification code (`length`, default 6) over one `autocomplete="one-time-code"` input, so typing advances, Backspace goes back and paste or SMS autofill fills every box. `onComplete`, `alphanumeric`, `separator`, `error` and `size`.
- New `Rating`: stars or any `icon` from 0 to `max`, `half` steps, `readOnly` display with partial fills, hover preview, slider keyboard and an optional `label`.
- New `Message`: one chat message with `avatar`, `name`, `variant` (bubble or plain), `direction`, and `time` and `actions` on hover, plus `attachments`, `citations`, `tasks` and a `typing` indicator as tall as a small avatar. Chat renders its messages with it, so every `ChatMessage` takes the same options. `author` is deprecated in favor of `name`, which shows above the message, or with `namePosition="bottom"` in light text below it next to the hover actions, always visible.
- Chat groups consecutive messages from the same sender (`groupMessages`, on by default) (same direction and name): the name and avatar show once per group, on the first message (or the last with `namePosition="bottom"`), and the other messages keep the avatar's space so the group stays aligned.
- Chat: `hideActions`, `hideTime`, `hideNames` and `hideAvatars` turn those parts off for every message; `namePosition` and `variant` set the default for every message, and a message's own value wins.
- Chat: Copy copies the message's rendered text, JSX included. Edit opens the message inline (Enter or Save, Escape to cancel) and calls `onEdit(message, text)`.
- DocumentTabs, CommandPalette and Autocomplete no longer scroll the page when they mount or move the active item; only their own list scrolls.
- Textarea: `minHeight` (default `5em`) sets the starting height. `rows` had no effect since the textarea grows with its content, and is now just the native attribute.
- Modal and Drawer: `modal={false}` opens beside the page with no backdrop, focus trap or scroll lock, for tool panels. The docs theme editor is now an inset non-modal Drawer.
- `Navbar` and `NavbarLink`: top bar with brand, links (current page marked, `as` for a router link) and actions; `sticky` option. The docs site uses it, and the minimized theme editor opens from its top-right button.
- Board: the focused column is centered in the board, capped by `focusWidth`.
- List: `bleed` pulls the list outward so item content lines up with the surrounding text, with the hover and selected backgrounds in the margin.
- TextPair: `leading` slot. An Avatar there is sized to the text's height (title + description) so the two balance; MemberList, BoardItem and ListItems with a description use the same look. A Badge in the title is compact so it fits the line.
- General components: `Skeleton` (text lines, circle and block loading placeholders; the sweep respects reduced motion), `Breadcrumbs` (nav landmark, `aria-current`, middle items fold into a Dropdown past `maxItems`), `Pagination` (page numbers with ellipses or a compact "1–20 of 340"; controlled with `page`/`onPageChange` or links with `href`), `NumberInput` (spinbutton with − and + buttons, min/max/step, arrow, PageUp/PageDown and Home/End keys, optional unit, clamps on blur, Escape reverts; a `leading` label or `icon` scrubs the value when dragged, `mixed` shows a Mixed placeholder), `Calendar` (WAI-ARIA date grid, single or range selection, `min`/`max`/`isDateDisabled`, several months, locale-aware names and week start via Intl), `DatePicker` and `DateRangePicker` (an input-style trigger that opens the Calendar in a Popover; the range picker shows two months and optional `dateRangePresets`).
- SaaS page components: `AppShell` (page frame with SideNav, header and main; the nav becomes a drawer below 640px; `landmarks={false}` when nested in another `<main>`), `StatTile` (KPI with good/bad delta and sparkline), `Sparkline` (inline SVG line/area chart labelled with its trend; `describeTrend`), `PlanCard` / `PlanCards` (pricing cards with highlighted and current-plan states, 2–4 in matching rows), `UsageMeter` (quota on Progress with warning and over-limit states), `FilterBar` (search, filter chips with Popover editors, add-filter menu, active count, clear all).
- People and activity: `ActivityFeed` (timeline with avatar or icon markers, relative `<time>`, attached content, grouping by day), `NotificationCenter` (bell with unread Badge opening a Popover: All/Unread tabs, mark all as read, per-item read and remove, EmptyState), `MemberList` (role per member, pending invites with Resend/Revoke, confirmed removal, invite form with TokenInput emails).
- Desktop components: `Inspector` (properties panel: `InspectorSection`, `InspectorRow`), `Panes` / `Pane` (any number of resizable panes with min/max, collapsing, nesting, keyboard separators and stored sizes; Split is unchanged), `DocumentTabs` (close button, middle-click and Delete, drag or Alt+Arrow to reorder, unsaved dot, overflow scrolling, add button), `MenuBar` (in-window File/Edit/View menubar on Dropdown, fits in TitleBar).
- `PropsTable` is no longer exported: it and VarsTable were docs-site tables and now live in the docs app, built on Table.
- Pagination: `size` defaults to sm.
- Badges inside buttons and inputs (and tabs, list items, menus) are compact: xs text, a fixed `--badge-in-button-height` (about 22px), centred with the same gap to the end edge as to top and bottom, and a radius concentric to the button's. Buttons expose `--button-height` and `--button-pad`. `--badge-end-inset` is gone.
- Kbd keys use xs text (the key size is unchanged), in menus too.
- FilterBar keeps a filter when its editor sets a value and closes in the same click (a Calendar pick), or when a click outside closes it. Popover now calls the current `onOpenChange`, not the one from when it opened. Option popovers are a small List like the menus (each row toggles its option, with a checkbox shown in front). `.checkbox__box--checked` draws a checked box without an input.
- Calendar: the month and year in the header are buttons that open a month grid or a year grid (12 at a time, paged with the arrows) to jump straight to a date; min/max disable what's out of range, Escape goes back to the days.
- `xs` size on Button, Dropdown, Input, NumberInput, Select, Segmented, ColorPicker and DatePicker: the same height as sm, with xs text. The Inspector example uses it.
- Drawer: `resizable` puts a handle on the free edge (drag, or arrow keys when focused; double-click resets; `minSize`), and `inset` floats it `--layout-gap` off the viewport edges, rounded and bordered all round. Modal gained `style` and `edge` (content on the dialog itself, outside the scrolling panel).
- Modal and Drawer: `header` takes custom header content in place of title and description (the close button stays at its end). With no header, title or description there is no header row and the close button floats as a ghost button in the top corner. Drawer dividers show only under a header and above a footer; the Drawer example has no footer by default.
- Max roundness (DocumentTabs close and add buttons too): dropdown menus, Select's open list and the command palette are exactly concentric around their items (`--menu-item-radius`, capped by `--radius-max`, plus the list padding), so their corners never clip the first or last item; modals cap at a control's radius plus the card padding; tables cap at `--radius-max` (16px); swatches cap at 12px. Checkboxes, Kbd keys and small swatches cap at 30% of their size, so a large `--radius` never makes them pills or circles.
- Calendar: day numbers use the small text size.
- FilterBar: the active count is a Badge on the Filter button (the "1 filter" text is gone; it is still announced). Badge passes HTML attributes through.
- FilterBar: the Filter button comes first and chips follow it; `searchPosition="trailing"` moves search to the end of the row (leave out `onSearchChange` for none).
- List: `size` (sm, md, lg) sizes every item, sm by default, so lists, menus, selects and pickers are compact unless you ask for more; lists inside, such as submenus, inherit it. Dropdown: `menuSize` for its items (`size` stays the trigger's).
- List: opt-in `navigable` gives a list one Tab stop with arrows, Home/End and typeahead.
- Dropdown: optional controlled `open` / `onOpenChange`; navigates `menuitemradio` and `menuitemcheckbox` items. Popover: initial focus and Tab wrapping skip items reached with arrow keys (calendar days, tree rows, notification rows).
- Components are built from other components wherever one applies. StatTile, PlanCard and Banner are Cards; HoverCard's panel is a Card; CommandPalette is a Modal; ColorPicker opens in a Popover with a Swatch preview and NumberInput fields; Collapsible's trigger, clickable StatusBar items, the DocumentTabs close control, Token's menu trigger and the Citations toggle are ghost Buttons; ListDivider and ToolbarSeparator are Dividers; labels, captions, headings and counts across components use Text.
- Inspector rows are DataList rows. DataList: `labelWidth` fixes the label column so several lists line up; rows can be written as `DataListItem` children; a row's label labels its single control, or names the group when it holds several. Labels are Text a step smaller than the values: sm in a default list, xs in `size="sm"` (the Inspector uses DataList sm as is).
- NumberInput: a `leading` label or `icon` scrubs the value when dragged, `mixed` shows a Mixed placeholder, Shift+Arrow steps by `largeStep`, Escape reverts typing. InspectorNumber is gone; use `NumberInput size="sm" hideStepper leading="X"`.
- Prop names now mean one thing everywhere (see Prop names above). Breaking renames: Card `action` → `trailing`; PlanCard `action` → `actions`; ActivityFeed event `action` → `verb`. Input's `icon`, `leading` and `trailing` content is muted by default, the same colour as before for icons; the typed value keeps the text colour.
- Text: `size="xs"` (plain --font-size-xs, unlike the uppercase `label`); `numeric` for aligned figures; HTML attributes (`id`, `role`, `aria-*`, `title`) pass through. Divider: `orientation="vertical"`. Popover: `panelLabel`. Modal: `aria-label`. New `.visually-hidden` utility class.
- Swatch styles ship in components.css (they were only in the docs stylesheet, so Swatch was unstyled in other apps).
- Tokens: `--skeleton-line-scale`, `--number-input-width`, `--calendar-cell-size`, `--calendar-month-gap`, `--app-shell-header-height`, `--app-shell-nav-width`, `--sparkline-height`, `--sparkline-stroke-width`, `--plan-card-min-width`, `--activity-feed-marker-size`, `--activity-feed-gap`, `--notification-center-width`, `--notification-center-max-height`, `--unread-dot-size`, `--inspector-label-width`, `--document-tabs-height`, `--document-tab-min-width`, `--document-tab-max-width`, `--badge-in-button-height`.

### 0.10.0
- New components for SaaS and desktop apps: `CommandPalette` (⌘K search over grouped commands), `Kbd` (keycap chips), `Popover` (click-opened panel for any content), `Drawer` (a Modal pinned to an edge), `Progress` (bar or ring, determinate or indeterminate), `EmptyState`, `Tree` (files and folders with tree keyboard navigation), `TitleBar` (drag region for frameless Electron/Tauri windows, traffic-light inset, optional window controls) and `StatusBar` / `StatusBarItem`.
- Tokens: `--z-popover` (25, below dropdowns), `--popover-max-width`, `--drawer-width(-sm|-lg)`, `--command-palette-width`, `--command-palette-max-height`, `--progress-height(-sm|-lg)`, `--empty-state-max-width`, `--title-bar-height`, `--title-bar-traffic-lights-width`, `--title-bar-control-width`, `--status-bar-height`.

### 0.9.1
- Every `icon` prop (and `Icon name`) also takes an element from any icon library: `icon={<HeartIcon />}` from Heroicons, Phosphor, lucide-react, react-icons... It gets the `icon` class, so `--icon-size` and `currentColor` apply. uizg never imports those libraries, so only the icons you use are bundled. Type: `IconType` (`IconName | ReactElement`). Select `options[].icon` still takes Lucide names only (the picker renders options as HTML).

### 0.8.10
- Table: `width: "auto"` on a Column measures the widest cell (header included) and sizes the `<col>` to it; never the flex column. Resizing pins the width, double-clicking the resizer re-measures.

### 0.8.9
- ListItem: `color="primary" | "danger"` prop; `danger` stays as an alias for `color="danger"`. Adds `list__item--primary`.

### 0.8.8
- SideNav: every block button label truncates (footer account included); with expandOnHover the collapse toggle is hidden in the rail; the rail also hides a block button's trailingIcon. Button trailing icons carry `button__icon--trailing`.

### 0.8.7
- BoardColumn spaces its children itself, so BoardItems placed directly in a column (without a List) get the 4px gap too.

### 0.8.6
- Board items are 4px apart.

### 0.8.5
- Board: the focused column hides its collapse toggle and always renders expanded, even if it was collapsed before focus.

### 0.8.4
- Split: double-clicking the divider sets a 50/50 split instead of the default size.

### 0.8.3
- Board focus mode: hidden columns are truly 0 wide even when collapsed, and the board drops its gap while focused, so no stray space remains beside the focused column. New `focusWidth` caps the focused column on wide boards.

### 0.8.2
- Tooltips render in the shared portal, like menus and hover cards, so nothing can clip or cover them. Same API.

### 0.8.1
- ActionBar actions take `overflow: "always"` to live in the "more" menu even when there is room; they keep icon, danger and items (as a submenu) and never count toward the inline width.

### 0.8.0
- Frame `color` (primary, success, warning, danger) tints the surface with that color at 5%.

### 0.7.3
- Composer and Chat: the microphone button is "Dictate" (voice-to-text), with `onDictate` replacing `onRecord`. `onRecord` still works as a deprecated alias.

### 0.7.2
- ActionBar grows to fill its flex row (`flex: 1 1 auto`) so it measures the real available width and no longer collapses early beside siblings; `justify="end"` aligns the buttons to the end.

### 0.7.1
- Dropdown docs: a "Nested menu" preset and usage notes for submenus.

### 0.7.0
- New `ActionBar`: buttons in a row that overflow into a "more" menu when the container is too narrow. Actions are data (`{ key, label, icon?, onClick?, href?, disabled?, danger?, variant?, color?, items? }`); an action with `items` is a Dropdown inline and a submenu in the "more" menu.

### 0.6.3
- Layer tokens in tokens.css: `--z-hover-card` 20, `--z-dropdown` 30, `--z-tooltip` 40, `--z-toast` 50, `--z-modal` 100. Hover cards now sit below dropdown menus, and an opening Dropdown closes any open HoverCard.

### 0.6.2
- HoverCard `width` and `panelClassName`, Dropdown `menuClassName`: style the portaled panel or menu, which the wrapper's className no longer reaches.

### 0.6.1
- HoverCard panels render in the shared portal, like Dropdown menus, so a sticky table cell can no longer trap them under later rows. Hover is tracked in JS with a short grace period between trigger and panel; the panel sets its own font so it does not inherit a mono or small cell.

### 0.6.0
- HoverCard `anchor` positions the panel against another element's anchor-name; `open` makes it controlled.
- Table `rowAnchors` gives each row `anchor-name: --table-row-<key>` and passes it to `render(row, i, { anchor })`. A cell's HoverCard with that anchor, `side="bottom"` and `align="end"` aligns to the row's right edge and opens below the row.

### 0.5.1
- Dropdown menus render in a portal at the end of body, so they are never clipped by table cells, sticky columns or scrolling panels. Anchoring, flipping, hover, nesting, outside click and Escape behave as before; Escape now returns focus to the trigger. Tokens and theme come from :root, so portaled menus need no extra setup; if you theme a subtree only, theme :root instead.

### 0.5.0
- Table `fill` stretches the table to its container. A column with `flex` (or the last non-sticky column) absorbs the extra width; other columns keep their pixel widths, and resizing, sticky columns and the column menu work as before.

### 0.4.0
- Composer has `onAttach` and `onRecord`, which show the same attach and record buttons Chat uses; `tools` renders after them.
- Composer `leading` aligns with the first line of text and stays put as the box grows.

### 0.3.4
- Autocomplete options match a small field: sm font, height and inset.

### 0.3.3
- Token menu hover follows the chip's corner radius.

### 0.3.2
- Small Selects have small options: sm font, control height and inset.

### 0.3.1
- Token renders a div (valid around its Dropdown) and the menu hover fills the full chip height.

### 0.3.0
- Token variants mirror Button: `default` is the raised look (what `outline` used to be), `outline` is now transparent with a border, `badge` unchanged. Callers using `variant="outline"` for the raised look should switch to `default`.
- Token `icon` accepts an array; each renders before the label.
- New `Textarea`: the Input frame with a growing textarea (`rows`, `maxHeight`, `size`, `mono`).

### 0.2.1
- Token menu highlight fills the whole chip when there is no remove button.
- ListText has top padding, so it works as a plain-case heading at the top of a menu.

### 0.2.0
- Icons come from Lucide (the `lucide` package, icon data only). Every `icon` prop accepts any Lucide name in camelCase, e.g. `circlePlus`, `squareKanban`. The old names still work; `dollar`, `more` and `refresh` are aliases. `iconNames` exports a curated list for pickers.
- `cx` and `IconName` are exported from the package index.
- `Card` has `titleSize`. `Chat` has `grow`. `Composer` has `leading`. `Select` has `prepend`.
- New token `--color-panel`: true white in light mode, a step above the background in dark mode.
- Split no longer adds horizontal overflow when its pane is closed. Select options are vertically centered.
- A Token with a `menu` is itself the trigger: click anywhere on it except the remove button. The chevron is now just an icon.
