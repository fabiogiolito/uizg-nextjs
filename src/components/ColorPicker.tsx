"use client";

import { useState, type CSSProperties } from "react";
import { Button } from "./Button";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { NumberInput } from "./NumberInput";
import { Popover } from "./Popover";
import { Slider } from "./Slider";
import { Swatch } from "./Swatch";
import { Text } from "./Text";

export type HSLA = { h: number; s: number; l: number; a: number };

export const toHsl = ({ h, s, l, a }: HSLA) => (a < 100 ? `hsl(${h} ${s}% ${l}% / ${a / 100})` : `hsl(${h} ${s}% ${l}%)`);

export type ColorPickerProps = {
  value?: HSLA;
  defaultValue?: HSLA;
  onChange?: (value: HSLA, css: string) => void;
  /** Hide the alpha slider. */
  noAlpha?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  /** Trigger label. Defaults to the hsl string. */
  label?: string;
  align?: "left" | "right";
  disabled?: boolean;
  className?: string;
};

const CHECKER = "repeating-conic-gradient(var(--color-border) 0 25%, var(--color-bg) 0 50%) 0 0 / 8px 8px";

/** A Popover with a color preview and H, S, L and alpha sliders, each with a typed NumberInput. */
export function ColorPicker({ value, defaultValue, onChange, noAlpha, size = "md", label, align = "left", disabled, className }: ColorPickerProps) {
  const t = useLabels();
  const [internal, setInternal] = useState<HSLA>(defaultValue ?? { h: 226, s: 100, l: 59, a: 100 });
  const color = value ?? internal;

  const set = (patch: Partial<HSLA>) => {
    const next = { ...color, ...patch };
    if (value === undefined) setInternal(next);
    onChange?.(next, toHsl(next));
  };

  const css = toHsl(color);
  const opaque = toHsl({ ...color, a: 100 });
  const { h, s, l } = color;

  const channels: Array<{ key: keyof HSLA; label: string; max: number; unit: string; background: string }> = [
    { key: "h", label: "H", max: 360, unit: "°", background: `linear-gradient(90deg, ${[0, 60, 120, 180, 240, 300, 360].map((x) => `hsl(${x} ${s}% ${l}%)`).join(", ")})` },
    { key: "s", label: "S", max: 100, unit: "%", background: `linear-gradient(90deg, hsl(${h} 0% ${l}%), hsl(${h} 100% ${l}%))` },
    { key: "l", label: "L", max: 100, unit: "%", background: `linear-gradient(90deg, hsl(${h} ${s}% 0%), hsl(${h} ${s}% 50%), hsl(${h} ${s}% 100%))` },
    ...(noAlpha ? [] : [{ key: "a" as const, label: "A", max: 100, unit: "%", background: `linear-gradient(90deg, transparent, ${opaque}), ${CHECKER}` }]),
  ];

  return (
    <Popover
      className={cx("color-picker", className)}
      panelClassName="color-picker__panel"
      panelLabel={t.colorPicker}
      width={300}
      align={align === "right" ? "end" : "start"}
      trigger={(props) => (
        <Button
          {...props}
          size={size}
          disabled={disabled}
          leading={<span className="color-picker__swatch" style={{ "--swatch": css } as CSSProperties} aria-hidden />}
          trailingIcon="chevronDown"
        >
          <Text as="span" size={size === "xs" ? "xs" : "sm"} mono className="color-picker__label">{label ?? css}</Text>
        </Button>
      )}
      content={
        <>
          <Swatch color={css} />
          <div className="color-picker__channels">
            {channels.map((c) => (
              <div key={c.key} className="color-picker__channel">
                <Text as="span" size="label" tone="subtle" className="color-picker__channel-label">{c.label}</Text>
                <Slider
                  size="sm"
                  min={0}
                  max={c.max}
                  value={color[c.key]}
                  onChange={(v) => set({ [c.key]: v })}
                  fill="none"
                  background={c.background}
                  aria-label={c.label}
                  className="color-picker__slider"
                />
                <NumberInput
                  size="sm"
                  mono
                  hideStepper
                  min={0}
                  max={c.max}
                  value={color[c.key]}
                  onValueChange={(v) => set({ [c.key]: v ?? 0 })}
                  unit={c.unit}
                  aria-label={t.channelValue(c.label)}
                />
              </div>
            ))}
          </div>
        </>
      }
    />
  );
}
