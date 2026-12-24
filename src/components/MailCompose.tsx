"use client";

import { useId, useState, type ReactNode } from "react";
import { Button } from "./Button";
import { Card } from "./Card";
import { Textarea } from "./Textarea";
import { Token } from "./Token";
import { TokenInput, type TokenItem } from "./TokenInput";
import type { Option } from "./useSuggestions";
import { cx } from "./cx";

type Recipients = {
  value?: TokenItem[];
  defaultValue?: TokenItem[];
  onChange?: (items: TokenItem[]) => void;
};

export type MailComposeProps = {
  /** Sender, above To: plain text for a fixed address, or a Select to choose one. */
  from?: ReactNode;
  /** Recipients, as tokens. Controlled with onToChange, or start from defaultTo. */
  to?: TokenItem[];
  defaultTo?: TokenItem[];
  onToChange?: (items: TokenItem[]) => void;
  cc?: TokenItem[];
  defaultCc?: TokenItem[];
  onCcChange?: (items: TokenItem[]) => void;
  bcc?: TokenItem[];
  defaultBcc?: TokenItem[];
  onBccChange?: (items: TokenItem[]) => void;
  /** Hide the Cc and Bcc buttons at the end of the To row. Rows with recipients still show. */
  hideCcBcc?: boolean;
  /** Suggestions while typing a recipient. Typed addresses are accepted too. */
  recipients?: Option[];
  subject?: string;
  defaultSubject?: string;
  onSubjectChange?: (subject: string) => void;
  body?: string;
  defaultBody?: string;
  onBodyChange?: (body: string) => void;
  /** Show the draft without editing: recipients can't be removed or added, subject and body are read-only. */
  readOnly?: boolean;
  /** Any row before the fields, e.g. a choice of drafts. */
  prepend?: ReactNode;
  /** Buttons under the body, at the start, e.g. Send and Schedule. */
  actions?: ReactNode;
  className?: string;
};

/** An email draft in a card: From, To, Cc, Bcc, subject and body as flat rows separated by lines, with actions under the body. */
export function MailCompose(props: MailComposeProps) {
  const { from, hideCcBcc, recipients, subject, defaultSubject, onSubjectChange, body, defaultBody, onBodyChange, readOnly, prepend, actions, className } = props;
  const id = useId();
  const has = (v?: TokenItem[], d?: TokenItem[]) => !!(v ?? d)?.length;
  const [showCc, setShowCc] = useState(has(props.cc, props.defaultCc));
  const [showBcc, setShowBcc] = useState(has(props.bcc, props.defaultBcc));

  const row = (key: string, label: string, field: ReactNode, end?: ReactNode) => (
    <Card sizeY="sm">
      <div className="mail-compose__row">
        <label htmlFor={`${id}-${key}`} className="mail-compose__label">{label}</label>
        {field}
        {end}
      </div>
    </Card>
  );
  const tokens = (key: string, r: Recipients) => readOnly
    ? <div id={`${id}-${key}`} className="mail-compose__field mail-compose__tokens">{(r.value ?? r.defaultValue ?? []).map((t) => <Token key={t.value} label={t.label} icon={t.icon} />)}</div>
    : <TokenInput id={`${id}-${key}`} className="mail-compose__field" value={r.value} defaultValue={r.defaultValue} onChange={r.onChange} options={recipients ?? []} allowCreate openOnFocus={!!recipients?.length} />;

  return (
    <Card sections className={cx("mail-compose", readOnly && "mail-compose--readonly", className)}>
      {prepend && <Card sizeY="sm" className="mail-compose__prepend">{prepend}</Card>}
      {from && row("from", "From:", <div id={`${id}-from`} className="mail-compose__field mail-compose__from">{from}</div>)}
      {row("to", "To:", tokens("to", { value: props.to, defaultValue: props.defaultTo, onChange: props.onToChange }),
        !readOnly && !hideCcBcc && (!showCc || !showBcc) && (
          <span className="mail-compose__cc-buttons">
            {!showCc && <Button size="sm" variant="ghost" onClick={() => setShowCc(true)}>Cc</Button>}
            {!showBcc && <Button size="sm" variant="ghost" onClick={() => setShowBcc(true)}>Bcc</Button>}
          </span>
        ))}
      {showCc && row("cc", "Cc:", tokens("cc", { value: props.cc, defaultValue: props.defaultCc, onChange: props.onCcChange }))}
      {showBcc && row("bcc", "Bcc:", tokens("bcc", { value: props.bcc, defaultValue: props.defaultBcc, onChange: props.onBccChange }))}
      {row("subject", "Subject:", <input id={`${id}-subject`} className="mail-compose__subject" readOnly={readOnly} value={subject} defaultValue={defaultSubject} onChange={(e) => onSubjectChange?.(e.target.value)} />)}
      <Card>
        <Textarea aria-label="Message" className="mail-compose__field" readOnly={readOnly} minHeight="8em" maxHeight="none" value={body} defaultValue={defaultBody} onChange={(e) => onBodyChange?.(e.target.value)} />
        {actions && <div className="mail-compose__actions">{actions}</div>}
      </Card>
    </Card>
  );
}
