"use client";

import type { ReactNode } from "react";
import { cx } from "./cx";
import { Collapsible } from "./Collapsible";
import { Button } from "./Button";
import { DataList, DataListItem, type DataListItemProps } from "./DataList";
import { Text } from "./Text";

export type InspectorProps = {
  /** Names the panel for screen readers, e.g. "Properties". */
  "aria-label"?: string;
  className?: string;
  /** InspectorSections. */
  children: ReactNode;
};

/** A properties panel, like the right sidebar of Figma or Xcode: titled sections of compact label and control rows. */
export function Inspector({ "aria-label": ariaLabel, className, children }: InspectorProps) {
  return (
    <div role={ariaLabel ? "region" : undefined} aria-label={ariaLabel} className={cx("inspector", className)}>
      {children}
    </div>
  );
}

export type InspectorSectionProps = {
  title: ReactNode;
  /** Buttons at the end of the header, e.g. add or more. They stay clickable without toggling the section. */
  actions?: ReactNode;
  /** Show a chevron that collapses the section. */
  collapsible?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children?: ReactNode;
};

export function InspectorSection({ title, actions, collapsible = true, open, defaultOpen = true, onOpenChange, className, children }: InspectorSectionProps) {
  const body = children ? (
    <DataList size="sm" even labelWidth="calc(var(--inspector-label-width) + var(--space-2))" className="inspector__body">
      {children}
    </DataList>
  ) : null;
  if (!collapsible) {
    return (
      <section className={cx("inspector__section", className)}>
        <div className="inspector__header">
          <Text as="h3" size="sm" weight="medium" className="inspector__title">
            {title}
          </Text>
          {actions && <div className="inspector__actions">{actions}</div>}
        </div>
        {body}
      </section>
    );
  }
  return (
    <Collapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      className={cx("inspector__section", className)}
      trigger={({ triggerProps }) => (
        <div className="inspector__header">
          <Text as="h3" size="sm" weight="medium" className="inspector__title">
            <Button variant="ghost" size="sm" block icon="chevronDown" className="inspector__toggle" {...triggerProps}>
              {title}
            </Button>
          </Text>
          {actions && <div className="inspector__actions">{actions}</div>}
        </div>
      )}
    >
      {body ?? <div />}
    </Collapsible>
  );
}

export type InspectorRowProps = DataListItemProps;

/**
 * A label and its controls: a DataListItem. With a single control the label is that control's
 * label, so clicking it focuses the control; with several (X and Y) the row is a group named by the
 * label and the controls share the width equally. Leave out the label to let the controls take the full width.
 */
export function InspectorRow(props: InspectorRowProps) {
  return <DataListItem {...props} />;
}
