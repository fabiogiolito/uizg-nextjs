"use client";

import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx";
import { Icon, type IconType } from "./Icon";
import { Text } from "./Text";

export type DataItem = { label: ReactNode; value: ReactNode; icon?: IconType };

export type DataListProps = {
  /** Rows as data. Or write them as DataListItem children; both can be combined (items first). */
  items?: DataItem[];
  /** Align values to the end of the row. */
  align?: "start" | "end";
  size?: "sm" | "md";
  /** Space between rows. */
  gap?: "sm" | "md" | "lg";
  /** Divider lines between rows. */
  divided?: boolean;
  /** Every row the same height (a small control), with label and value vertically centered. */
  even?: boolean;
  /** Fixed width of the label column (any CSS length), so several lists line up. Defaults to the longest label. */
  labelWidth?: string;
  className?: string;
  /** DataListItem rows. */
  children?: ReactNode;
};

/** Labels are a step smaller than values: sm for md lists, xs for sm lists. */
const LabelSize = createContext<"sm" | "xs">("sm");

/**
 * Label and value pairs in a grid. The label column is as wide as the longest label, up to
 * --data-label-max-width, or fixed with labelWidth; values take the remaining space.
 */
export function DataList({ items, align = "start", size = "md", gap = "md", divided, even, labelWidth, className, children }: DataListProps) {
  return (
    <LabelSize.Provider value={size === "sm" ? "xs" : "sm"}>
      <dl
        className={cx("data-list", align === "end" && "data-list--end", size === "sm" && "data-list--sm", gap !== "md" && `data-list--gap-${gap}`, divided && "data-list--divided", even && "data-list--even", labelWidth && "data-list--fixed", className)}
        style={labelWidth ? ({ "--data-label-width": labelWidth } as CSSProperties) : undefined}
      >
        {items?.map((item, i) => (
          <DataListItem key={i} label={item.label} icon={item.icon}>
            {item.value}
          </DataListItem>
        ))}
        {children}
      </dl>
    </LabelSize.Provider>
  );
}

export type DataListItemProps = {
  /** Leave out to let the value take the full width of the row. */
  label?: ReactNode;
  icon?: IconType;
  className?: string;
  /** The value: text, or one or more form controls. */
  children?: ReactNode;
};

const CONTROLS = "input:not([type=hidden]), select, textarea";

/**
 * One row of a DataList. When the value is a single form control, the label is that control's
 * label (clicking it focuses the control); with several (X and Y), the value is a group named by
 * the label, and the controls share its width equally.
 */
export function DataListItem({ label, icon, className, children }: DataListItemProps) {
  const id = useId();
  const labelSize = useContext(LabelSize);
  const valueRef = useRef<HTMLDivElement>(null);
  const [control, setControl] = useState<{ for?: string; group: boolean }>({ group: false });
  // Runs after every render, since the controls inside can change with the children; setControl only fires on a change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const found = valueRef.current?.querySelectorAll<HTMLElement>(CONTROLS) ?? [];
    if (found.length === 1 && !found[0].id) found[0].id = `${id}-control`;
    const next = { for: found.length === 1 ? found[0].id : undefined, group: found.length > 1 };
    if (next.for !== control.for || next.group !== control.group) setControl(next);
  });
  const hasLabel = label !== undefined && label !== null && label !== false;
  return (
    <div className={cx("data-list__row", !hasLabel && "data-list__row--full", className)}>
      {hasLabel && (
        <dt className="data-list__label">
          {icon && <Icon name={icon} className="data-list__icon" />}
          <Text as="label" id={id} htmlFor={control.for} size={labelSize} weight="medium" tone="muted" className="data-list__text">
            {label}
          </Text>
        </dt>
      )}
      <dd className="data-list__value">
        <div ref={valueRef} role={control.group ? "group" : undefined} aria-labelledby={control.group && hasLabel ? id : undefined} className="data-list__content">
          {children}
        </div>
      </dd>
    </div>
  );
}
