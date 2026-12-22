"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Collapsible } from "./Collapsible";
import { Icon, type IconType } from "./Icon";
import { Input } from "./Input";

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
            <button type="button" className="inspector__toggle" {...triggerProps}>
              <Icon name="chevronDown" className="inspector__chevron" />
              {title}
            </button>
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

export type InspectorNumberProps = {
  /** Short prefix inside the field, e.g. "X" or "W". Drag it sideways to scrub the value. */
  label?: string;
  /** Icon prefix instead of a text label, e.g. a rotation or corner radius glyph. Also scrubs. */
  icon?: IconType;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Several selected objects disagree: the field is empty with a "Mixed" placeholder until edited. */
  mixed?: boolean;
  min?: number;
  max?: number;
  /** Arrow and scrub increment. Shift multiplies it by 10. */
  step?: number;
  /** Shown after the number, e.g. "px", "%" or "°". */
  unit?: string;
  disabled?: boolean;
  /** Accessible name; defaults to the label when it is text. */
  "aria-label"?: string;
  className?: string;
};

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/**
 * A compact number field for inspectors: a spinbutton that commits on Enter or blur, steps with Up and
 * Down (Shift for 10 steps), reverts on Escape, and scrubs when its prefix is dragged.
 */
export function InspectorNumber({ label, icon, value, defaultValue = 0, onChange, mixed, min, max, step = 1, unit, disabled, "aria-label": ariaLabel, className }: InspectorNumberProps) {
  const [internal, setInternal] = useState(defaultValue);
  const [draft, setDraft] = useState<string | null>(null);
  const current = value ?? internal;
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const round = (n: number) => Number(n.toFixed(Math.min(4, decimals(step))));
  const commit = (n: number) => {
    const next = round(clamp(n));
    setInternal(next);
    if (next !== current || mixed) onChange?.(next);
  };
  const commitDraft = () => {
    if (draft === null) return;
    const n = parseFloat(draft);
    setDraft(null);
    if (!Number.isNaN(n)) commit(n);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") return commitDraft();
    if (e.key === "Escape" && draft !== null) {
      e.preventDefault();
      e.stopPropagation();
      return setDraft(null);
    }
    const dir = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const base = draft !== null && !Number.isNaN(parseFloat(draft)) ? parseFloat(draft) : mixed ? 0 : current;
    setDraft(null);
    commit(base + dir * step * (e.shiftKey ? 10 : 1));
  };

  const onScrub = (e: PointerEvent<HTMLSpanElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const start = mixed ? 0 : current;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => commit(start + Math.round((ev.clientX - startX) / 2) * step * (ev.shiftKey ? 10 : 1));
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  };

  return (
    <Input
      size="sm"
      className={cx("inspector-number", className)}
      leading={
        (label || icon) && (
          <span className="inspector-number__scrub" onPointerDown={onScrub} aria-hidden>
            {icon ? <Icon name={icon} /> : label}
          </span>
        )
      }
      trailing={unit && <span className="inspector-number__unit" aria-hidden>{unit}</span>}
      role="spinbutton"
      inputMode="decimal"
      autoComplete="off"
      spellCheck={false}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      aria-valuenow={mixed ? undefined : current}
      aria-valuetext={mixed ? "Mixed" : unit ? `${current}${unit}` : undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      placeholder={mixed ? "Mixed" : undefined}
      value={draft ?? (mixed ? "" : String(current))}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={commitDraft}
      onKeyDown={onKeyDown}
    />
  );
}
