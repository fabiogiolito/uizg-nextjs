"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { scrollIntoNearest } from "./scroll";
import { Input, type InputProps } from "./Input";
import { List, ListItem } from "./List";
import { Text } from "./Text";
import { useAnchoredMenu, useSuggestions, type Option, type SuggestionSource } from "./useSuggestions";

/** Id of the option at `index` in the suggestion list `listId`; the create row comes after the results. */
export const suggestionId = (listId: string, index: number) => `${listId}-option-${index}`;

/** Combobox attributes for the input that drives a SuggestionMenu. */
export function comboboxProps(listId: string, open: boolean, active: number, count: number) {
  return {
    role: "combobox",
    "aria-expanded": open,
    "aria-autocomplete": "list" as const,
    "aria-controls": open ? listId : undefined,
    "aria-activedescendant": open && count && active >= 0 ? suggestionId(listId, active) : undefined,
  };
}

export type SuggestionMenuProps = {
  /** Id of the listbox, referenced by the input's aria-controls. */
  id: string;
  results: Option[];
  active: number;
  loading: boolean;
  canCreate: boolean;
  query: string;
  /** Render a custom "create" row. */
  createLabel?: (query: string) => ReactNode;
  isSelected?: (option: Option) => boolean;
  onPick: (option: Option) => void;
  onCreate?: (query: string) => void;
  onHover: (index: number) => void;
  emptyText?: ReactNode;
};

/** The suggestion list shared by Autocomplete and TokenInput. */
export function SuggestionMenu({ id, results, active, loading, canCreate, query, createLabel, isSelected, onPick, onCreate, onHover, emptyText }: SuggestionMenuProps) {
  const t = useLabels();
  // Focus stays in the input, so the active option is scrolled into view by hand.
  useEffect(() => {
    scrollIntoNearest(document.getElementById(suggestionId(id, active)));
  }, [id, active]);
  return (
    <List role="listbox" id={id} aria-busy={loading || undefined} className="autocomplete__list">
      {loading && results.length === 0 && (
        <Text size="sm" tone="subtle" className="autocomplete__status">{t.loadingOptions}</Text>
      )}
      {!loading && results.length === 0 && !canCreate && query && (
        <Text size="sm" tone="subtle" className="autocomplete__status">{emptyText === undefined ? t.noResults : emptyText}</Text>
      )}
      {results.map((o, i) => {
        const selected = isSelected?.(o) ?? false;
        return (
          <ListItem
            key={o.value}
            id={suggestionId(id, i)}
            role="option"
            aria-selected={selected}
            icon={o.icon}
            label={o.label}
            description={o.description}
            trailing={o.trailing}
            disabled={o.disabled}
            selected={selected}
            trailingIcon={selected ? "check" : undefined}
            className={cx("autocomplete__option", i === active && "autocomplete__option--active")}
            onMouseEnter={() => onHover(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(o)}
          />
        );
      })}
      {canCreate && (
        <ListItem
          id={suggestionId(id, results.length)}
          role="option"
          aria-selected={false}
          icon="plus"
          label={createLabel ? createLabel(query) : t.createOption(query)}
          className={cx("autocomplete__option", "autocomplete__option--create", results.length === active && "autocomplete__option--active")}
          onMouseEnter={() => onHover(results.length)}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onCreate?.(query)}
        />
      )}
    </List>
  );
}

/** With freeText, only the arrow keys choose what Enter picks. */
const noHover = () => {};

export type AutocompleteProps = SuggestionSource &
  Omit<InputProps, "value" | "defaultValue" | "onChange" | "onSelect"> & {
    /** Currently selected option (controlled). */
    value?: Option | null;
    /** Initial option when uncontrolled. */
    defaultValue?: Option | null;
    onChange?: (option: Option | null) => void;
    onCreate?: (query: string) => void;
    createLabel?: (query: string) => ReactNode;
    emptyText?: ReactNode;
    /**
     * Takes any text; the options are only suggestions. Enter or leaving the field accepts what is typed, as
     * `{ value: text, label: text }`, or as the option when it is exactly the label of a listed one. Nothing is
     * highlighted until an arrow key is pressed, so Enter submits a form as in a plain input. `allowCreate` has no effect.
     */
    freeText?: boolean;
  };

/** Text input with a suggestion list. Picks one option, or with `freeText` takes any text. */
export function Autocomplete({
  options,
  loadOptions,
  openOnFocus,
  allowCreate,
  minQuery,
  value: valueProp,
  defaultValue,
  onChange,
  onCreate,
  createLabel,
  emptyText,
  freeText,
  className,
  ...inputProps
}: AutocompleteProps) {
  const s = useSuggestions({ options, loadOptions, openOnFocus, allowCreate: allowCreate && !freeText, minQuery, startInactive: freeText });
  const [internal, setInternal] = useState<Option | null>(defaultValue ?? null);
  const value = valueProp !== undefined ? valueProp : internal;
  const change = (o: Option | null) => {
    if (valueProp === undefined) setInternal(o);
    onChange?.(o);
  };
  const anchorRef = useRef<HTMLLabelElement>(null);
  const listId = useId();
  // Any text is fine with freeText, so there is no "no results" to report.
  const show = s.shouldShow && (!freeText || s.count > 0 || s.loading);
  const { menuRef, anchorStyle, menuStyle } = useAnchoredMenu(show, anchorRef);
  // The visible text and the filter query are separate: focusing shows the current label but an
  // unfiltered list, so other options stay reachable. Typing filters.
  const [typed, setTyped] = useState<string | null>(null);
  const text = typed ?? value?.label ?? "";

  const pick = (o: Option) => {
    if (o.disabled) return;
    if (freeText) return accept(o);
    const same = o.value === value?.value;
    change(same ? null : o);
    setTyped(null);
    s.setQuery("");
    s.setOpen(false);
  };
  const accept = (o: Option | null) => {
    if (o?.value !== value?.value || o?.label !== value?.label) change(o);
    setTyped(null);
    s.setQuery("");
    s.setOpen(false);
  };
  /** freeText: takes what is typed, as the listed option with that label if there is one. */
  const acceptTyped = () => {
    if (typed === null) return s.setOpen(false);
    const label = typed.trim();
    const listed = s.results.filter((o) => o.label === label && !o.disabled);
    accept(!label ? null : (listed.find((o) => o.value === value?.value) ?? listed[0] ?? (label === value?.label ? value : { value: label, label })));
  };
  const create = (q: string) => {
    if (onCreate) onCreate(q);
    else change({ value: q, label: q });
    s.setOpen(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // this Enter confirms an IME entry
    // Not prevented, so a form submits as with a plain input.
    if (freeText && e.key === "Enter" && (!show || s.active < 0)) return acceptTyped();
    if (!show) {
      if (e.key === "ArrowDown") s.setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); s.move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); s.move(-1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (s.active < s.results.length) pick(s.results[s.active]);
      else if (s.canCreate) create(s.query);
    } else if (e.key === "Escape") {
      s.setOpen(false);
      if (freeText) s.setActive(-1);
    }
  };

  return (
    <div className={cx("autocomplete", className)}>
      <Input
        {...inputProps}
        containerRef={anchorRef}
        containerStyle={anchorStyle}
        {...comboboxProps(listId, show, s.active, s.count)}
        autoComplete="off"
        value={text}
        onChange={(e) => {
          setTyped(e.target.value);
          s.setQuery(e.target.value);
          s.setOpen(true);
        }}
        onFocus={() => {
          if (!freeText) setTyped(null);
          s.setQuery("");
          s.setOpen(true);
        }}
        onBlur={() => {
          if (freeText) return acceptTyped();
          setTyped(null);
          s.setOpen(false);
        }}
        onKeyDown={onKeyDown}
      />
      {show && (
        <div ref={menuRef} popover="manual" className="dropdown__menu autocomplete__menu" style={menuStyle}>
          <SuggestionMenu
            id={listId}
            results={s.results}
            active={s.active}
            loading={s.loading}
            canCreate={s.canCreate}
            query={s.query}
            createLabel={createLabel}
            isSelected={(o) => o.value === value?.value}
            onPick={pick}
            onCreate={create}
            onHover={freeText ? noHover : s.setActive}
            emptyText={emptyText}
          />
        </div>
      )}
    </div>
  );
}
