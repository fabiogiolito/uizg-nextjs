"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "./cx";
import { Collapsible } from "./Collapsible";
import { Button } from "./Button";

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
  const body = children ? <div className="inspector__body">{children}</div> : null;
  if (!collapsible) {
    return (
      <section className={cx("inspector__section", className)}>
        <div className="inspector__header">
          <h3 className="inspector__title">{title}</h3>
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
          <h3 className="inspector__title">
            <Button variant="ghost" size="sm" block icon="chevronDown" className="inspector__toggle" {...triggerProps}>
              {title}
            </Button>
          </h3>
          {actions && <div className="inspector__actions">{actions}</div>}
        </div>
      )}
    >
      {body ?? <div />}
    </Collapsible>
  );
}

export type InspectorRowProps = {
  /** Short label in the left column. Leave out to let the controls take the full width. */
  label?: ReactNode;
  className?: string;
  /** One control, or two or more shared equally, e.g. X and Y. */
  children: ReactNode;
};

/**
 * A label and its controls. The row is a group named by the label; with a single native control
 * the label is also that control's label, so clicking it focuses the control.
 */
export function InspectorRow({ label, className, children }: InspectorRowProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLLabelElement>(null);
  useEffect(() => {
    const controls = ref.current?.querySelectorAll<HTMLElement>("input:not([type=hidden]), select, textarea") ?? [];
    if (labelRef.current) labelRef.current.htmlFor = controls.length === 1 ? controls[0].id : "";
  });
  return (
    <div ref={ref} role="group" aria-labelledby={label ? id : undefined} className={cx("inspector__row", !label && "inspector__row--full", className)}>
      {label && (
        <label ref={labelRef} id={id} className="inspector__label">
          {label}
        </label>
      )}
      <div className="inspector__controls">{children}</div>
    </div>
  );
}
