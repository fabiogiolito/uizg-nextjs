"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { AttachmentData } from "./Attachment";
import { AttachmentList } from "./AttachmentList";
import { Button } from "./Button";
import { Card } from "./Card";
import { DropZone } from "./DropZone";
import { Dropdown } from "./Dropdown";
import { ListItem } from "./List";
import { useLabels } from "./Locale";
import { variableText } from "./mentions";
import { Textarea } from "./Textarea";
import { Token } from "./Token";
import { TokenInput, type TokenItem } from "./TokenInput";
import { Tooltip } from "./Tooltip";
import type { Mention } from "./useMentions";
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
  /** The body scrolls past this height, with attachments and actions staying in view. Any CSS length; --mail-compose-body-max-height by default. */
  bodyMaxHeight?: string | number;
  /**
   * Variables for the body, for email templates. The body stores each as {{value}} and shows a token with its label. Typing { opens a
   * menu of them, and an Insert variable button sits next to the actions. Fill them in with fillVariables(body, values).
   */
  variables?: Option[];
  /** Files and images attached to the draft, shown between the body and the actions. */
  attachments?: AttachmentData[];
  onRemoveAttachment?: (id: string) => void;
  /** Drag or Alt+Arrow to reorder the attachments; receives the ids in their new order. */
  onReorderAttachments?: (ids: string[]) => void;
  /** Retry button on attachments whose upload failed (those with error). */
  onRetryAttachment?: (id: string) => void;
  /** Shows an attach button next to the actions. */
  onAttach?: () => void;
  /** When set, the card is a drop target and files dropped onto it are passed here. */
  onFiles?: (files: File[]) => void;
  /** Accepted file types for dropping. */
  accept?: string;
  /** Show the draft without editing: recipients and attachments can't be removed or added, subject and body are read-only. */
  readOnly?: boolean;
  /** Any row before the fields, e.g. a choice of drafts. */
  prepend?: ReactNode;
  /** Buttons under the body, at the start, e.g. Send and Schedule. */
  actions?: ReactNode;
  className?: string;
};

const variableMentions = (variables: Option[]): Mention[] =>
  // "{{" too, for people who type the stored form.
  ["{{", "{"].map((trigger) => ({ trigger, items: variables, toText: (o) => variableText(o.value) }));

/** An email draft in a card: From, To, Cc, Bcc, subject and body as flat rows separated by lines, with attachments and actions under the body. */
export function MailCompose(props: MailComposeProps) {
  const t = useLabels();
  const { from, hideCcBcc, recipients, subject, defaultSubject, onSubjectChange, body, defaultBody, onBodyChange, bodyMaxHeight = "var(--mail-compose-body-max-height)", variables, attachments, onRemoveAttachment, onReorderAttachments, onRetryAttachment, onAttach, onFiles, accept, readOnly, prepend, actions, className } = props;
  const id = useId();
  const has = (v?: TokenItem[], d?: TokenItem[]) => !!(v ?? d)?.length;
  const [showCc, setShowCc] = useState(has(props.cc, props.defaultCc));
  const [showBcc, setShowBcc] = useState(has(props.bcc, props.defaultBcc));

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const bodyUsed = useRef(false);
  // A line above the footer while text is hidden below the fold. JS rather than a scroll-driven animation, which Safari lacks.
  const [more, setMore] = useState(false);
  const checkMore = () => {
    const el = bodyRef.current;
    if (el) setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  };
  useEffect(checkMore);
  const insertVariable = (o: Option) => {
    const el = bodyRef.current;
    if (!el) return;
    // Before the body has had a caret, the end is a better place than the start.
    if (!bodyUsed.current) el.setSelectionRange(el.value.length, el.value.length);
    el.focus();
    // Deprecated, but the only way to insert that counts as typing, so the body handles it as such.
    document.execCommand("insertText", false, variableText(o.value));
  };
  const canInsert = !readOnly && !!variables?.length;
  const canAttach = !readOnly && !!onAttach;
  const hasAttachments = !!attachments?.length;
  const hasActions = !!actions || canInsert || canAttach;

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

  const card = (
    <Card sections className={cx("mail-compose", readOnly && "mail-compose--readonly", className)}>
      {prepend && <Card sizeY="sm" className="mail-compose__prepend">{prepend}</Card>}
      {from && row("from", t.mailFrom, <div id={`${id}-from`} className="mail-compose__field mail-compose__from">{from}</div>)}
      {row("to", t.mailTo, tokens("to", { value: props.to, defaultValue: props.defaultTo, onChange: props.onToChange }),
        !readOnly && !hideCcBcc && (!showCc || !showBcc) && (
          <span className="mail-compose__cc-buttons">
            {!showCc && <Button size="sm" variant="ghost" onClick={() => setShowCc(true)}>{t.addCc}</Button>}
            {!showBcc && <Button size="sm" variant="ghost" onClick={() => setShowBcc(true)}>{t.addBcc}</Button>}
          </span>
        ))}
      {showCc && row("cc", t.mailCc, tokens("cc", { value: props.cc, defaultValue: props.defaultCc, onChange: props.onCcChange }))}
      {showBcc && row("bcc", t.mailBcc, tokens("bcc", { value: props.bcc, defaultValue: props.defaultBcc, onChange: props.onBccChange }))}
      {row("subject", t.mailSubject, <input id={`${id}-subject`} className="mail-compose__subject" readOnly={readOnly} value={subject} defaultValue={defaultSubject} onChange={(e) => onSubjectChange?.(e.target.value)} />)}
      <Card className="mail-compose__main">
        <Textarea ref={bodyRef} aria-label={t.message} className="mail-compose__field mail-compose__body" readOnly={readOnly} minHeight="8em" maxHeight={bodyMaxHeight} value={body} defaultValue={defaultBody} onValueChange={onBodyChange} mentions={variables && variableMentions(variables)} onFocus={() => { bodyUsed.current = true; }} onScroll={checkMore} />
        {(hasAttachments || hasActions) && (
          <div className={cx("mail-compose__footer", more && "mail-compose__footer--divider")}>
            {hasAttachments && (
              <AttachmentList attachments={attachments!} size="sm" layout="scroll" onRemove={readOnly ? undefined : onRemoveAttachment} onReorder={readOnly ? undefined : onReorderAttachments} onRetry={readOnly ? undefined : onRetryAttachment} className="mail-compose__attachments" />
            )}
            {hasActions && (
              <div className="mail-compose__actions">
                {actions}
                {canAttach && (
                  <Tooltip content={t.attach} side="top">
                    <Button variant="ghost" icon="paperclip" aria-label={t.attach} onClick={onAttach} />
                  </Tooltip>
                )}
                {canInsert && (
                  <Dropdown label={t.insertVariable} icon="braces" variant="ghost">
                    {variables!.map((o) => <ListItem key={o.value} icon={o.icon} label={o.label} description={o.description} trailing={o.trailing} disabled={o.disabled} onClick={() => insertVariable(o)} />)}
                  </Dropdown>
                )}
              </div>
            )}
          </div>
        )}
      </Card>
    </Card>
  );

  if (!onFiles || readOnly) return card;
  return <DropZone onFiles={onFiles} accept={accept} className="mail-compose__drop">{card}</DropZone>;
}
