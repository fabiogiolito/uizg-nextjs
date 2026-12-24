"use client";

import { useId, type ReactNode } from "react";
import { Card } from "./Card";
import { Textarea } from "./Textarea";
import { TokenInput, type TokenItem } from "./TokenInput";
import type { Option } from "./useSuggestions";
import { cx } from "./cx";

export type MailComposeProps = {
  /** Recipients, as tokens. Controlled with onToChange, or start from defaultTo. */
  to?: TokenItem[];
  defaultTo?: TokenItem[];
  onToChange?: (items: TokenItem[]) => void;
  /** Suggestions while typing a recipient. Typed addresses are accepted too. */
  recipients?: Option[];
  subject?: string;
  defaultSubject?: string;
  onSubjectChange?: (subject: string) => void;
  body?: string;
  defaultBody?: string;
  onBodyChange?: (body: string) => void;
  /** Row above the fields, e.g. a choice of drafts. */
  leading?: ReactNode;
  /** Buttons at the bottom right, e.g. Copy and Send. */
  actions?: ReactNode;
  className?: string;
};

/** An email draft in a card: recipients, subject and body as flat fields separated by lines, with actions under the body. */
export function MailCompose({ to, defaultTo, onToChange, recipients, subject, defaultSubject, onSubjectChange, body, defaultBody, onBodyChange, leading, actions, className }: MailComposeProps) {
  const id = useId();
  return (
    <Card sections className={cx("mail-compose", className)}>
      {leading && <Card className="mail-compose__leading">{leading}</Card>}
      <Card>
        <div className="mail-compose__row">
          <label htmlFor={`${id}-to`} className="mail-compose__label">To:</label>
          <TokenInput id={`${id}-to`} className="mail-compose__field" value={to} defaultValue={defaultTo} onChange={onToChange} options={recipients ?? []} allowCreate openOnFocus={!!recipients?.length} tokenVariant="badge" />
        </div>
      </Card>
      <Card>
        <div className="mail-compose__row">
          <label htmlFor={`${id}-subject`} className="mail-compose__label">Subject:</label>
          <input id={`${id}-subject`} className="mail-compose__subject" value={subject} defaultValue={defaultSubject} onChange={(e) => onSubjectChange?.(e.target.value)} />
        </div>
      </Card>
      <Card>
        <Textarea aria-label="Message" className="mail-compose__field" minHeight="8em" maxHeight="none" value={body} defaultValue={defaultBody} onChange={(e) => onBodyChange?.(e.target.value)} />
        {actions && <div className="mail-compose__actions">{actions}</div>}
      </Card>
    </Card>
  );
}
