# Feedback from a real shop + admin app (European Portuguese), 2026-12-30

Collected while building a real shop + admin in European Portuguese with uizg at commit 379b28f. The app uses uizg as a package (transpilePackages, theme done only by overriding tokens).

Ground rules for all of it: existing apps must look and behave the same without changing any code; every new prop, token or provider defaults to today's behavior. Update the docs pages and USAGE.md (0.12.0 section) for each item. Confirm each item in the code before changing it; if something already exists, say how to use it instead. Verify at 390px and 1280px, with keyboard only, and in light and dark mode.

## Priority 1: Localization

Problem: many built-in texts are fixed in English with no prop to change them, so an app in another language ships with mixed-language screen reader labels, tooltips and visible text.

Fixed today, with no prop (not exhaustive, search for the rest):
- Calendar / DatePicker: "Previous month", "Next month", "Previous year(s)", "Next year(s)", "Months", "Years", "…, choose a month/year", "Presets"
- TimePicker: "Times", "Choose time"
- Modal, ImageViewer: "Close". Drawer: "Resize"
- Banner: "Dismiss". Toast: "Dismiss", "Dismiss all" (visible text), region "Notifications"
- NumberInput: "Decrease", "Increase". PasswordInput: "Show password"
- PhoneInput: "Search countries" (visible placeholder), country button label
- Pagination: "Previous page", "Next page", "Page n"
- FilterBar: "All filters are in use" (visible), "Remove X filter"
- Table: "Select all rows", "Select row", "Sorted", and the visible menu items "Sort ascending", "Sort descending", "Rename", "Hide column"
- SideNav: "Expand navigation", "Collapse navigation". Steps: "Step x of y"
- Token: "Remove". Attachment: "Remove attachment", "Retry …". Avatar: "n more"
- Carousel, ImageCropper, EventCalendar, Timeline, Board, CodeBlock, CommandPalette, Composer, MemberList, NotificationCenter, Questionnaire, Reactions, AudioPlayer, VideoPlayer

Others have a prop, but an English default that must be repeated in every use: ConfirmDialog ("Confirm", "Cancel"), CopyButton ("Copied"), AppShell ("Open navigation"), DateRangePicker ("Pick dates"), Autocomplete ("No results"), FilterBar ("Search…"), Spinner ("Loading"), Progress, Breadcrumbs, PlanCard, Feedback and more.

Wanted:
1. One provider, in the style of the existing IconProvider, that takes `locale` and a typed, partial `labels` dictionary. Labels with values are functions, e.g. page: (n) => `Page ${n}`, so word order and plurals work.
2. Order: the component's own prop, then the provider, then English.
3. `locale` from the provider is the default for every component that already takes a `locale` prop (Calendar, DatePicker, EventCalendar, Timeline, Table, RelativeTime, ActivityFeed…), including the first day of the week.
4. Ship a complete pt-PT dictionary (European Portuguese, not Brazilian) as a separate import, so it isn't bundled when unused.
5. A check that fails if a component gains a hardcoded user-facing string.

Done when: a page with every component, wrapped in the pt-PT provider, has no English in its visible text, aria-labels, titles or placeholders.

## Priority 2: Phones and touch

1. Touch sizes. Controls don't grow on touch screens. We set --control-height: 44px under @media (pointer: coarse). Offer this as a built-in option, and make sure size="sm" and icon-only buttons (close, remove, calendar arrows) also get a hit area of about 44px, even if they look smaller.
2. Input zoom on iPhone. The base font is 14px, and iOS Safari zooms the page when a field under 16px gets focus. We raised the whole theme to 16px to avoid it. Fields alone should be at least 16px on coarse pointers.
3. Reordering. useSortable / SortableList use native HTML drag events, which are unreliable on phones, and the only alternative is Alt+Arrow. We added "Move up" / "Move down" buttons by hand. Please use pointer events with a drag handle (touch-action: none on the handle only, so the page still scrolls), offer optional built-in move buttons, and announce the new position to screen readers.
4. NumberInput. The + and - buttons have tabIndex={-1} and English labels. For a cart, where they are the main control, we wrote our own. Add an option for reachable buttons with a contextual label ("Add one Chicken bowl").
5. Toasts. At the bottom they cover fixed action bars, and an open Drawer covers them. Allow an offset for the app's own bottom bar (including the safe area), and decide and document how toasts and overlays stack.

## Priority 3: Table

Table already has width: "auto", fill and flex, but its default is fixed pixel columns. For simple read-only tables, on phones and on paper, we wrote plain tables instead.
1. A simple mode where the browser sizes the columns, with wrapping text and no resizing.
2. A phone layout: rows as stacked cards with the column name beside each value, or a way to mark columns as secondary.
3. Print styles: full width, no sticky cells, no inner scrolling, header repeated on each page, rows not split between pages.

## Priority 4: Theme tokens

Several are already in THEMING-NOTES.md; this is a vote from real use.
1. --font-heading (defaults to --font-primary), plus --heading-weight and --heading-letter-spacing. Missed most: we had to target .text--display, .text--title and .text-pair--title .text-pair__title by hand.
2. A --field-border-color token. The default border was too faint against white for field outlines (WCAG 1.4.11 asks for 3:1), so we override .input, .textarea and .select__control.
3. Focus ring: width, offset and an opaque variant. We rewrote --focus-ring to make it clearly visible on a cream background.
4. --control-radius separate from --container-radius.
5. --shadow-color, for warm shadows without rewriting all three.
6. A contrast check in the theme editor: warn when text, subtle text, primary, success or warning pairs fall under 4.5:1.

## Priority 5: Small API improvements

1. Button with href: accept target, rel and download in the types. The code already passes them to the link, but ButtonProps only has button attributes. A union type on href would fix it.
2. A quantity stepper component ("- 2 +"), starting as a single "Add" button when the quantity is 0.
3. A sticky bottom bar for phones (total + main action) that respects the safe area and works with Toaster.
4. A documented recipe for a product card: photo, name, tags, price and quantity.

## Log (later findings)

From the customers and statistics screens:
- ConfirmDialog: the "Type … to confirm" text is fixed in English. (localization)
- StatTile: "Up" and "Down" are fixed in English, and so are the charts' screen reader summaries. PhoneInput's country names too. (localization)
- BarChart, horizontal: long names run out of the chart. Truncate or wrap them, with the full name in the tooltip.
- BarChart: one formatter for both the axis and the tooltip. Allow a separate one for each, e.g. "1000 €" on the axis and "1000,00 €" in the tooltip.
- Table: sorting can't be driven by the URL. Support controlled sorting with header links (href per column), so sorting works on the server and can be shared.

From the delivery schedule screens:
- SortableList announcements when moving an item are fixed in English. DatePicker and TimePicker were replaced by native fields for the same reason. Progress has an English default label. (localization)
- ToggleButton with fill looks disabled when it isn't pressed.
- Input: style doesn't limit the width of the box, so narrow fields (a time, a quantity) need a wrapper.
- Buttons lose keyboard focus when they become disabled, e.g. "Move up" once the item reaches the top. Offer an option that uses aria-disabled and keeps the focus.
- BadgeProps isn't exported.

From the weekly menu dates:
- Calendar: no way to say why a day is disabled ("full", "closed", "outside the menu dates"). Accept a reason per day, shown as a tooltip and read by screen readers.
- A date range field for forms: two linked dates, with typing, validation and an error on either end. DateRangePicker is a popover with presets.

From the shopping list:
- Autocomplete doesn't work for free text: Enter picks the first suggestion instead of what was typed, and the text is lost on blur. Add a mode where the typed text wins and suggestions are optional.
- Toasts are covered by an open Drawer, which fills the screen on phones.
- Checkbox: a large size, and an option that strikes the label through when checked, for to-do lists.

From the menu opening time:
- A single date and time field for forms. (Check: DatePicker already has a `time` option.)
- Toast: a full stop is added for screen readers even when the title already ends in one ("Menu saved..").
- Calendar: "today" follows the browser's time zone. Accept a time zone, or a `today` prop.

From the empty states and list filters:
- FilterBar has fixed English texts: "Clear all", "All filters are in use", "Remove {field} filter", "1 filter" / "{n} filters", "any" and "{n} selected". (localization)
- Token: its remove button is always called "Remove". Modal and Drawer: the X is always called "Close". (localization)
- Dropdown: no way to reach its trigger button (a ref), which makes it hard to return focus to it after a filter is removed.
- Input type="search" shows the browser's own blue clear icon. Style it with the theme, or offer a clear button.

From the customer login:
- PhoneInput: fixed English texts ("Country: Portugal", "Search countries") and English country names. Accept labels, and take the names from the locale. (localization)
- Calendar: "Previous month" and "Next month" are fixed in English even with locale="pt-PT". (localization)

From approving orders:
- Modal: no way to block closing while something is being saved, or to choose where focus goes when the button that opened it no longer exists.

From the final review:
- Card: the title is always an h3. Accept a heading level.
- Toaster and Banner have fixed English labels for screen readers. (localization)
- Tabs don't scroll sideways on narrow screens, so they widen the page.
- All the CSS comes in one file, and each page uses only a small part of it. Offer CSS per component.
