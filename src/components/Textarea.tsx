"use client";

import { useId, type Ref, type TextareaHTMLAttributes } from "react";
import { cx } from "./cx";
import { useFieldControl } from "./Input";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  size?: "sm" | "md" | "lg";
  /** Starting height before content grows it. Any CSS length. */
  minHeight?: string | number;
  /** Stops growing here and scrolls. Any CSS length. */
  maxHeight?: string | number;
  mono?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
};

const px = (v: string | number) => (typeof v === "number" ? `${v}px` : v);

/** Multi-line Input: the same field frame, growing with content from `minHeight` up to `maxHeight`. */
export function Textarea({ size = "md", minHeight = "3em", maxHeight = 240, mono, className, id, style, ...rest }: TextareaProps) {
  const generatedId = useId();
  const field = useFieldControl();
  const textareaId = id ?? generatedId;
  return (
    <label htmlFor={textareaId} className={cx("input", "input--multiline", size !== "md" && `input--${size}`, mono && "input--mono", className)}>
      <textarea
        id={textareaId}
        className="input__control"
        {...field.aria}
        style={{ minHeight: px(minHeight), maxHeight: px(maxHeight), ...style }}
        {...rest}
      />
    </label>
  );
}
