"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLabels } from "./Locale";
import { Text } from "./Text";
import { cx } from "./cx";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { ButtonGroup } from "./ButtonGroup";
import { Dropdown } from "./Dropdown";
import { Icon, type IconType } from "./Icon";
import { Input } from "./Input";
import { List, ListItem } from "./List";
import { Popover } from "./Popover";
import type { Option } from "./useSuggestions";

/** One active filter: a field and the values picked for it. */
export type Filter = { field: string; values: string[] };

export type FilterField = {
  key: string;
  label: string;
  icon?: IconType;
  /** Choices; the default editor is a list of checkboxes over them. */
  options?: Option[];
  /** Custom editor in the chip's popover instead of the checkboxes. Call onChange with the new values. */
  editor?: (values: string[], onChange: (values: string[]) => void, close: () => void) => ReactNode;
  /** Chip text for the picked values; defaults to their labels, or a count past two. */
  summary?: (values: string[]) => ReactNode;
};

export type FilterBarProps = {
  fields: FilterField[];
  /** Active filters, in chip order. Controlled: update them in onChange. */
  filters: Filter[];
  onChange: (filters: Filter[]) => void;
  /** Search text. Leave out search and onSearchChange to hide the search field. */
  search?: string;
  onSearchChange?: (search: string) => void;
  searchPlaceholder?: string;
  /** Search at the start of the row, before the Filter button, or at the end. */
  searchPosition?: "leading" | "trailing";
  addLabel?: string;
  size?: "sm" | "md";
  /** Content at the end of the row, e.g. a sort Dropdown or a view switch. */
  trailing?: ReactNode;
  className?: string;
};

/**
 * Search plus filter chips for a list or table. Each active filter is a chip that opens a Popover to
 * edit it and has its own remove button; "Filter" adds one and opens its editor right away. A filter
 * left empty when its editor closes is dropped. Shows how many filters are active and clears them all.
 */
export function FilterBar({ fields, filters, onChange, search, onSearchChange, searchPlaceholder: searchProp, searchPosition = "leading", addLabel, size = "sm", trailing, className }: FilterBarProps) {
  const t = useLabels();
  const searchPlaceholder = searchProp ?? t.search;
  const [editing, setEditing] = useState<string | null>(null);
  const fieldOf = (key: string) => fields.find((f) => f.key === key);
  // An editor can set a value and close in the same click, before the new filters come back as props;
  // reading the latest ones keeps the close from dropping the filter it just set.
  const latest = useRef(filters);
  useLayoutEffect(() => {
    latest.current = filters;
  });
  const emit = (next: Filter[]) => {
    latest.current = next;
    onChange(next);
  };
  const setValues = (key: string, values: string[]) => emit(latest.current.map((f) => (f.field === key ? { ...f, values } : f)));
  const root = useRef<HTMLDivElement>(null);
  // A removed chip takes focus with it; hand it to the add button (or the search) instead of the page.
  const refocus = () => requestAnimationFrame(() => (root.current?.querySelector<HTMLElement>(".filter-bar__add button") ?? root.current?.querySelector<HTMLElement>(".filter-bar__search input"))?.focus());
  const remove = (key: string) => {
    emit(latest.current.filter((f) => f.field !== key));
    refocus();
  };
  const active = filters.filter((f) => f.values.length > 0).length;
  const available = fields.filter((f) => !filters.some((x) => x.field === f.key));

  const summary = (field: FilterField, values: string[]) => {
    if (field.summary) return field.summary(values);
    if (!values.length) return t.anyValue;
    const labels = values.map((v) => field.options?.find((o) => o.value === v)?.label ?? v);
    return labels.length > 2 ? t.selectedCount(labels.length) : labels.join(", ");
  };

  const searchField = onSearchChange && <Input size={size} icon="search" type="search" value={search ?? ""} onChange={(e) => onSearchChange(e.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder.replace(/…$/, "")} className="filter-bar__search" />;
  // The Filter button stays first so chips appear after it in the order they were added. Its badge
  // counts the active filters; the count is announced by the status region below.
  const addButton = (
    <Dropdown
      size={size}
      variant="ghost"
      icon="listFilter"
      label={<>{addLabel ?? t.filter}{active > 0 && <Badge variant="flat" color="primary" aria-hidden className="filter-bar__badge">{active}</Badge>}</>}
      className="filter-bar__add"
    >
      {available.length === 0 && <ListItem label={t.allFiltersUsed} disabled />}
      {available.map((f) => (
        <ListItem
          key={f.key}
          icon={f.icon}
          label={f.label}
          onClick={() => {
            onChange([...filters, { field: f.key, values: [] }]);
            setEditing(f.key);
          }}
        />
      ))}
    </Dropdown>
  );

  return (
    <div ref={root} role="search" className={cx("filter-bar", className)}>
      {searchPosition === "leading" && searchField}
      {addButton}
      {filters.map((filter) => {
        const field = fieldOf(filter.field);
        if (!field) return null;
        const onValues = (values: string[]) => setValues(field.key, values);
        return (
          <ButtonGroup key={field.key} className="filter-bar__chip">
            <Popover
              open={editing === field.key}
              onOpenChange={(open) => {
                setEditing(open ? field.key : null);
                if (!open && !latest.current.find((f) => f.field === field.key)?.values.length) remove(field.key);
              }}
              // Checkbox lists get a fixed width; a custom editor (a Calendar, a range) sizes the panel itself.
              width={field.editor ? undefined : 240}
              panelClassName={field.editor ? undefined : "filter-bar__menu"}
              trigger={(props) => (
                <Button {...props} size={size} icon={field.icon}>
                  <span className="filter-bar__field">{field.label}</span>
                  <span className="filter-bar__summary">{summary(field, filter.values)}</span>
                </Button>
              )}
              content={(close) =>
                field.editor ? (
                  field.editor(filter.values, onValues, close)
                ) : (
                  // A small List like the menus; each row toggles its option and shows a checkbox for it.
                  <List aria-label={field.label} navigable>
                    {field.options?.map((o) => {
                      const on = filter.values.includes(o.value);
                      return (
                        <ListItem
                          key={o.value}
                          aria-pressed={on}
                          leading={
                            <span className="checkbox checkbox--bare checkbox--sm" aria-hidden>
                              <span className={cx("checkbox__box", on && "checkbox__box--checked")}>
                                <Icon name="check" className="checkbox__icon" />
                              </span>
                            </span>
                          }
                          icon={o.icon}
                          label={o.label}
                          onClick={() => onValues(on ? filter.values.filter((v) => v !== o.value) : [...filter.values, o.value])}
                        />
                      );
                    })}
                  </List>
                )
              }
            />
            <Button size={size} icon="x" aria-label={t.removeFilter(field.label)} onClick={() => remove(field.key)} />
          </ButtonGroup>
        );
      })}
      {/* Always rendered so screen readers hear the count change. */}
      <Text as="span" role="status" className="visually-hidden">{active === 0 ? "" : t.filterCount(active)}</Text>
      {(active > 0 || search) && (
        <Button
          size={size}
          variant="ghost"
          onClick={() => {
            onChange([]);
            onSearchChange?.("");
            refocus();
          }}
        >
          {t.clearAll}
        </Button>
      )}
      {(trailing || (searchPosition === "trailing" && searchField)) && (
        <div className="filter-bar__trailing">
          {searchPosition === "trailing" && searchField}
          {trailing}
        </div>
      )}
    </div>
  );
}
