"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import type { IconType } from "./Icon";
import { List, ListItem } from "./List";
import { TextPair } from "./TextPair";

export type SettingsNavItem = { id: string; label: ReactNode; icon?: IconType };

export type SettingsLayoutProps = {
  /** Section links. Each id must match a SettingsSection id. Leave out for a single-section page. */
  sections?: SettingsNavItem[];
  /** SettingsSections. */
  children: ReactNode;
  /** There are unsaved changes: shows the save bar. */
  dirty?: boolean;
  onSave?: () => void;
  onDiscard?: () => void;
  /** Disables the save bar buttons while a save is in flight. */
  saving?: boolean;
  /** Text in the save bar. */
  message?: ReactNode;
  saveLabel?: string;
  discardLabel?: string;
  /** Names the section nav for screen readers. */
  "aria-label"?: string;
  className?: string;
};

/**
 * A settings page: a nav of sections at the side (a scrolling row on top on narrow widths), the
 * sections themselves, and a save bar that slides up while there are unsaved changes. The nav marks
 * the section being read as current while the page scrolls.
 */
export function SettingsLayout({ sections, children, dirty, onSave, onDiscard, saving, message = "You have unsaved changes", saveLabel = "Save changes", discardLabel = "Discard", "aria-label": ariaLabel = "Settings sections", className }: SettingsLayoutProps) {
  const [current, setCurrent] = useState(sections?.[0]?.id);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = contentRef.current;
    if (!root || !sections?.length) return;
    // The current section is the first one whose top is in the upper part of the viewport.
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const first = sections.find((s) => visible.has(s.id));
        if (first) setCurrent(first.id);
      },
      { rootMargin: "0px 0px -60% 0px" },
    );
    for (const s of sections) {
      const el = root.querySelector(`[id="${CSS.escape(s.id)}"]`);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [sections]);

  return (
    <div className={cx("settings-layout", !sections?.length && "settings-layout--single", className)}>
      {/* The outer element is the size container; the grid lives inside so the container query can change it. */}
      <div className="settings-layout__body">
        {sections && sections.length > 0 && (
          <nav className="settings-layout__nav" aria-label={ariaLabel}>
            <List>
              {sections.map((s) => (
                <ListItem key={s.id} href={`#${s.id}`} icon={s.icon} label={s.label} selected={s.id === current} onClick={() => setCurrent(s.id)} />
              ))}
            </List>
          </nav>
        )}
        <div ref={contentRef} className="settings-layout__content">
          {children}
          <div className={cx("settings-layout__save-bar", dirty && "settings-layout__save-bar--visible")} inert={!dirty}>
            <span role="status" className="settings-layout__message">{dirty ? message : null}</span>
            <Button variant="ghost" disabled={saving} onClick={onDiscard}>{discardLabel}</Button>
            <Button variant="fill" color="primary" disabled={saving} onClick={onSave}>{saveLabel}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export type SettingsSectionProps = {
  /** Anchor for the SettingsLayout nav. */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Fields: Field, Switch, Select, Choice and so on. */
  children: ReactNode;
  className?: string;
};

/** One settings group: title and description on the start side, the fields beside it, stacked below on narrow widths. */
export function SettingsSection({ id, title, description, children, className }: SettingsSectionProps) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={titleId} className={cx("settings-section", className)}>
      <TextPair size="lg" titleAs="h2" titleId={titleId} title={title} description={description} className="settings-section__text" />
      <div className="settings-section__fields">{children}</div>
    </section>
  );
}
