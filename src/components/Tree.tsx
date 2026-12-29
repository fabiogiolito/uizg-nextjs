"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Reveal } from "./Collapsible";
import { Icon, type IconType } from "./Icon";

export type TreeNode = {
  id: string;
  label: ReactNode;
  icon?: IconType;
  /** Content at the end of the row, e.g. a count or a status dot. */
  trailing?: ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
};

export type TreeProps = {
  items: TreeNode[];
  /** Id of the selected node (controlled). */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string, node: TreeNode) => void;
  /** Ids of open nodes (controlled). */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Row size, as Button sizes. Defaults to sm, like List. */
  size?: "sm" | "md" | "lg";
  /** Where the open/close chevron goes: "end" (after the label) keeps icons lined up with nearby nav items; "start" is the classic file-tree look. */
  togglePosition?: "start" | "end";
  "aria-label"?: string;
  className?: string;
};

type Row = { node: TreeNode; parent: string | null };

/**
 * A file or folder tree with real tree semantics. One row is in the tab order; arrows move between
 * visible rows, Right opens a node or steps into it, Left closes it or steps out to the parent, and
 * Home/End jump to the ends. Clicking a row selects it and toggles it when it has children.
 */
export function Tree({ items, selected: selectedProp, defaultSelected = null, onSelect, expanded: expandedProp, defaultExpanded = [], onExpandedChange, size = "sm", togglePosition = "end", "aria-label": ariaLabel, className }: TreeProps) {
  const id = useId();
  const [selectedState, setSelectedState] = useState(defaultSelected);
  const [expandedState, setExpandedState] = useState(defaultExpanded);
  const [focused, setFocused] = useState<string | null>(null);
  const selected = selectedProp === undefined ? selectedState : selectedProp;
  const expanded = new Set(expandedProp ?? expandedState);

  // Rows a user can reach right now: every node whose ancestors are all open, in display order.
  const visible: Row[] = [];
  const walk = (nodes: TreeNode[], parent: string | null) => {
    for (const node of nodes) {
      visible.push({ node, parent });
      if (node.children?.length && expanded.has(node.id)) walk(node.children, node.id);
    }
  };
  walk(items, null);
  const reachable = visible.filter((r) => !r.node.disabled);
  const tabStop = [focused, selected].find((k) => reachable.some((r) => r.node.id === k)) ?? reachable[0]?.node.id;

  const rowId = (key: string) => `${id}-${key}`;
  const focus = (key: string) => {
    setFocused(key);
    document.getElementById(rowId(key))?.focus();
  };
  const setOpen = (key: string, open: boolean) => {
    const next = new Set(expanded);
    if (open) next.add(key);
    else next.delete(key);
    setExpandedState([...next]);
    onExpandedChange?.([...next]);
  };
  const select = (node: TreeNode) => {
    setSelectedState(node.id);
    onSelect?.(node.id, node);
  };

  const onKeyDown = (e: KeyboardEvent, row: Row) => {
    const { node, parent } = row;
    const i = reachable.indexOf(row);
    const open = expanded.has(node.id);
    const hasChildren = !!node.children?.length;
    const go = (target?: string | null) => {
      e.preventDefault();
      if (target) focus(target);
    };
    if (e.key === "ArrowDown") return go(reachable[i + 1]?.node.id);
    if (e.key === "ArrowUp") return go(reachable[i - 1]?.node.id);
    if (e.key === "Home") return go(reachable[0]?.node.id);
    if (e.key === "End") return go(reachable[reachable.length - 1]?.node.id);
    if (e.key === "ArrowRight" && hasChildren) {
      if (!open) return (e.preventDefault(), setOpen(node.id, true));
      return go(node.children!.find((c) => !c.disabled)?.id);
    }
    if (e.key === "ArrowLeft") {
      if (hasChildren && open) return (e.preventDefault(), setOpen(node.id, false));
      return go(parent);
    }
  };

  const render = (nodes: TreeNode[], level: number): ReactNode =>
    nodes.map((node) => {
      const row = visible.find((r) => r.node === node);
      const hasChildren = !!node.children?.length;
      const open = expanded.has(node.id);
      return (
        <div key={node.id} role="none" className="tree__node">
          <Button
            id={rowId(node.id)}
            role="treeitem"
            aria-level={level}
            aria-expanded={hasChildren ? open : undefined}
            aria-selected={selected === node.id}
            tabIndex={tabStop === node.id ? 0 : -1}
            disabled={node.disabled}
            variant="ghost"
            size={size}
            block
            // At the start the chevron comes before the icon, so both go in the leading slot.
            leading={
              togglePosition === "start" ? (
                <>
                  <Icon name="chevronRight" className={cx("tree__toggle", !hasChildren && "tree__toggle--leaf", open && "tree__toggle--open")} />
                  {node.icon && <Icon name={node.icon} />}
                </>
              ) : node.icon && <Icon name={node.icon} />
            }
            trailingIcon={togglePosition === "end" && hasChildren ? "chevronRight" : undefined}
            trailing={node.trailing}
            className={cx("tree__item", selected === node.id && "tree__item--selected")}
            onFocus={() => setFocused(node.id)}
            onClick={() => {
              select(node);
              if (hasChildren) setOpen(node.id, !open);
            }}
            onKeyDown={(e) => row && onKeyDown(e, row)}
          >
            {node.label}
          </Button>
          {hasChildren && (
            <Reveal open={open}>
              <div role="group" className="tree__children">
                {render(node.children!, level + 1)}
              </div>
            </Reveal>
          )}
        </div>
      );
    });

  return (
    <div role="tree" aria-label={ariaLabel} className={cx("tree", size !== "md" && `tree--${size}`, togglePosition === "end" && "tree--toggle-end", className)}>
      {render(items, 1)}
    </div>
  );
}
