"use client";

import { createContext, useContext, useEffect, useId, useRef, type CSSProperties, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { Text } from "./Text";
import { cx } from "./cx";
import { Icon, type IconType } from "./Icon";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  /** xs is sm's height with smaller text, for dense panels like an Inspector. */
  size?: "xs" | "sm" | "md" | "lg";
  icon?: IconType;
  /** Text shown before the control, e.g. "https://". */
  prepend?: ReactNode;
  /** Text shown after the control, e.g. ".com". */
  append?: ReactNode;
  /** Custom element rendered after the control inside the field (a badge, a shortcut hint). */
  trailing?: ReactNode;
  mono?: boolean;
  /** Content rendered before the control inside the field, e.g. tokens. */
  leading?: ReactNode;
  /** Style for the field container. The input itself takes `style`, except its widths, which size the container too; this wins over them. */
  containerStyle?: CSSProperties;
  containerRef?: Ref<HTMLLabelElement>;
  /** Field grows with wrapped leading content. */
  wrap?: boolean;
  ref?: Ref<HTMLInputElement>;
};

/** Splits off the widths, which belong to the visible box, from what styles the text inside it. */
function splitWidth({ width, minWidth, maxWidth, inlineSize, minInlineSize, maxInlineSize, ...rest }: CSSProperties = {}) {
  const box = Object.entries({ width, minWidth, maxWidth, inlineSize, minInlineSize, maxInlineSize }).filter(([, v]) => v !== undefined);
  return [Object.fromEntries(box) as CSSProperties, rest] as const;
}

export function Input({ size = "md", icon, prepend, append, trailing, leading, mono, wrap, containerStyle, containerRef, className, id, style, ...rest }: InputProps) {
  // Explicit association: without htmlFor the label would control its first labelable descendant,
  // which in a token input is the first token's remove button.
  const generatedId = useId();
  const field = useFieldControl();
  const inputId = id ?? generatedId;
  const [boxStyle, controlStyle] = splitWidth(style);
  return (
    <label
      ref={containerRef}
      style={{ ...boxStyle, ...containerStyle }}
      htmlFor={inputId}
      className={cx("input", size !== "md" && `input--${size}`, mono && "input--mono", wrap && "input--wrap", className)}
    >
      {prepend && <span className="input__addon input__addon--prepend">{prepend}</span>}
      {icon && <Icon name={icon} className="input__icon" />}
      {leading}
      <input id={inputId} className="input__control" style={controlStyle} {...field.aria} {...rest} />
      {trailing}
      {append && <span className="input__addon input__addon--append">{append}</span>}
    </label>
  );
}

type FieldContextValue = { label?: string; hintId?: string; error?: boolean };
const FieldContext = createContext<FieldContextValue | null>(null);

/** What a control inside a Field needs: its label text and the attributes linking the hint and the error state. Empty outside a Field. */
export function useFieldControl() {
  const field = useContext(FieldContext);
  return {
    label: field?.label,
    aria: {
      "aria-describedby": field?.hintId,
      "aria-invalid": field?.error || undefined,
    },
  };
}

export type FieldProps = {
  label?: string;
  hint?: string;
  error?: boolean;
  children: ReactNode;
};

/**
 * Label + control + hint wrapper. The label is a real label for the first Input, Textarea or Select
 * inside (a Slider or Segmented takes it as its name), the hint describes the controls, and `error`
 * marks them invalid.
 */
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLLabelElement>(null);
  // Point the label at the first native control, whatever renders it. Children can change on any render.
  useEffect(() => {
    const control = ref.current?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea");
    if (labelRef.current) labelRef.current.htmlFor = control?.id ?? "";
  });
  return (
    <FieldContext.Provider value={{ label, hintId, error }}>
      <div ref={ref} className={cx("field", error && "field--error")}>
        {label && (
          <label ref={labelRef} className="field__label">
            {label}
          </label>
        )}
        {children}
        {hint && (
          <Text as="span" id={hintId} size="sm" tone="subtle" className="field__hint">
            {hint}
          </Text>
        )}
      </div>
    </FieldContext.Provider>
  );
}
