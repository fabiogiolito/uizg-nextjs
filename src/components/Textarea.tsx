"use client";

import { useId, useImperativeHandle, useRef, useState, type Ref, type SyntheticEvent, type TextareaHTMLAttributes } from "react";
import { cx } from "./cx";
import { useFieldControl } from "./Input";
import { useMentions, type Mention } from "./useMentions";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  size?: "sm" | "md" | "lg";
  /** Starting height before content grows it. Any CSS length. */
  minHeight?: string | number;
  /** Stops growing here and scrolls. Any CSS length. */
  maxHeight?: string | number;
  mono?: boolean;
  /** The text after every change. With mentions, use it instead of onChange, whose event has the text as shown, tokens and all. */
  onValueChange?: (value: string) => void;
  /** Suggestion menus that open at the caret, whose picked items show as tokens, as in Composer. The value stays a plain string. */
  mentions?: Mention[];
  ref?: Ref<HTMLTextAreaElement>;
};

const px = (v: string | number) => (typeof v === "number" ? `${v}px` : v);

/** Multi-line Input: the same field frame, growing with content from `minHeight` up to `maxHeight`. */
export function Textarea({ size = "md", minHeight = "5em", maxHeight = 240, mono, value, defaultValue, onChange, onValueChange, mentions, onKeyDown, name, className, id, style, ref, ...rest }: TextareaProps) {
  const generatedId = useId();
  const field = useFieldControl();
  const textareaId = id ?? generatedId;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  const [own, setOwn] = useState(defaultValue ?? "");
  const text = String(value ?? own);
  const mention = useMentions(mentions, text, (next) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  }, inputRef, "input__control");
  // The mention handlers run along with the ones passed in.
  const passed = rest as Record<string, unknown>;
  const mentionProps = Object.fromEntries(Object.entries(mention.inputProps ?? {}).map(([key, own]) => {
    const other = passed[key];
    return [key, typeof own === "function" && typeof other === "function" ? (e: SyntheticEvent) => { (own as (e: SyntheticEvent) => void)(e); other(e); } : own];
  }));

  return (
    <>
      <label htmlFor={textareaId} className={cx("input", "input--multiline", size !== "md" && `input--${size}`, mono && "input--mono", className)}>
        <textarea
          ref={inputRef}
          id={textareaId}
          className="input__control"
          {...field.aria}
          style={{ minHeight: px(minHeight), maxHeight: px(maxHeight), ...style }}
          {...rest}
          {...mentionProps}
          {...(mentions ? { value: mention.shown } : { value, defaultValue, name })}
          onChange={(e) => {
            onChange?.(e);
            mention.change(e.target);
          }}
          onKeyDown={(e) => {
            if (!mention.onKeyDown(e)) onKeyDown?.(e);
          }}
        />
        {mention.mirror}
        {/* A form gets the value, not the text as shown. */}
        {mentions && name && <input type="hidden" name={name} form={rest.form} disabled={rest.disabled} value={text} />}
      </label>
      {mention.menu}
    </>
  );
}
