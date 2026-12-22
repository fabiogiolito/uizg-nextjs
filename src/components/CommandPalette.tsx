"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { type IconType } from "./Icon";
import { Input } from "./Input";
import { Kbd } from "./Kbd";
import { List, ListItem, ListSection } from "./List";
import { Text } from "./Text";

export type Command = {
  id: string;
  label: string;
  description?: ReactNode;
  icon?: IconType;
  /** Keys shown at the end of the row, e.g. ["⌘", "N"]. Display only; bind the shortcut yourself. */
  shortcut?: string[];
  /** Section heading; commands with the same group are listed together, in order of first appearance. */
  group?: string;
  /** Extra words that match the search, e.g. synonyms. */
  keywords?: string[];
  disabled?: boolean;
  onSelect: () => void;
};

export type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  /** Called on ⌘K or Ctrl+K anywhere on the page. Pass it to enable the shortcut. */
  onOpen?: () => void;
  commands: Command[];
  placeholder?: string;
  emptyText?: ReactNode;
  className?: string;
};

const matches = (c: Command, q: string) => {
  const text = [c.label, c.group, ...(c.keywords ?? [])].join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => text.includes(word));
};

/**
 * Search and run any command from the keyboard. A native dialog with a search field over a grouped
 * list: typing filters by label, group and keywords, arrows move the highlight while focus stays in
 * the field, Enter runs the command and closes. Empty search shows everything.
 */
export function CommandPalette({ open, onClose, onOpen, commands, placeholder = "Type a command or search…", emptyText = "No results", className }: CommandPaletteProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [activeState, setActive] = useState(0);
  const listId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery("");
      setActive(0);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!onOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      if (open) onClose();
      else onOpen();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpen, onClose]);

  const q = query.trim().toLowerCase();
  const results = commands.filter((c) => !q || matches(c, q));
  const enabled = results.filter((c) => !c.disabled);
  const active = enabled.length ? Math.min(activeState, enabled.length - 1) : 0;
  const activeCommand = enabled[active];
  const optionId = (c: Command) => `${listId}-${c.id}`;
  const groups = [...new Set(results.map((c) => c.group))];

  useEffect(() => {
    if (activeCommand) document.getElementById(`${listId}-${activeCommand.id}`)?.scrollIntoView({ block: "nearest" });
  }, [listId, activeCommand]);

  const run = (c: Command) => {
    onClose();
    c.onSelect();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const move = (d: number) => {
      e.preventDefault();
      if (enabled.length) setActive((active + d + enabled.length) % enabled.length);
    };
    if (e.key === "ArrowDown") move(1);
    else if (e.key === "ArrowUp") move(-1);
    else if (e.key === "Enter" && activeCommand) {
      e.preventDefault();
      run(activeCommand);
    }
  };

  const item = (c: Command) => (
    <ListItem
      key={c.id}
      id={optionId(c)}
      role="option"
      aria-selected={c === activeCommand}
      icon={c.icon}
      label={c.label}
      description={c.description}
      disabled={c.disabled}
      trailing={c.shortcut && <Kbd keys={c.shortcut} />}
      className={cx("command-palette__item", c === activeCommand && "command-palette__item--active")}
      onMouseMove={() => !c.disabled && setActive(enabled.indexOf(c))}
      // Focus stays in the search field.
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => run(c)}
    />
  );

  return (
    <dialog
      ref={ref}
      aria-label="Command palette"
      className={cx("modal", "command-palette", className)}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="command-palette__panel">
        <Input
          icon="search"
          placeholder={placeholder}
          aria-label="Search commands"
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeCommand ? optionId(activeCommand) : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="command-palette__search"
        />
        <List role="listbox" id={listId} aria-label="Commands" className="command-palette__list">
          {results.length === 0 && <Text size="sm" tone="subtle" className="command-palette__empty">{emptyText}</Text>}
          {groups.map((g) => {
            const items = results.filter((c) => c.group === g).map(item);
            return g ? <ListSection key={g} title={g}>{items}</ListSection> : items;
          })}
        </List>
      </div>
    </dialog>
  );
}
