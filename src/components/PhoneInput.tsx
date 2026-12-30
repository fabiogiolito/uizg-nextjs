"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type KeyboardEvent } from "react";
import { cx } from "./cx";
import { comboboxProps, SuggestionMenu } from "./Autocomplete";
import { Button } from "./Button";
import { Input, type InputProps } from "./Input";
import { useLabels, useProvidedLocale } from "./Locale";
import { Popover } from "./Popover";
import { countryName, detectCountry, flagEmoji, formatNational, phoneCountries, phoneCountry, phoneDigits, phoneExample, phoneValidity, splitPhone, stripTrunk, type PhoneCountry, type PhoneValidity } from "./phoneCountries";
import { useSuggestions, type Option } from "./useSuggestions";

const countryOptions = new Map<string, Option[]>();
/** Every country by name, matched by name (with or without accents), code and dial code. */
function getOptions(locale: string) {
  const cached = countryOptions.get(locale);
  if (cached) return cached;
  const options = phoneCountries
    .map(({ code, dial }) => {
      const label = countryName(code, locale);
      return { value: code, label, icon: <span>{flagEmoji(code)}</span>, trailing: `+${dial}`, keywords: `${label.normalize("NFD").replace(/\p{M}/gu, "")} ${code} +${dial}` };
    })
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  countryOptions.set(locale, options);
  return options;
}

/** Search field over the country list, the current country first. Mounted with the panel, so every opening starts fresh. */
function CountryList({ selected, locale, onPick }: { selected: string; locale: string; onPick: (code: string) => void }) {
  const t = useLabels();
  // Searching by dial code lists the main country of a shared code first: United Kingdom before Guernsey.
  const [byDial, setByDial] = useState(false);
  const options = useMemo(() => {
    const names = getOptions(locale);
    const all = byDial ? phoneCountries.map((c) => names.find((o) => o.value === c.code)!) : names;
    return [...all.filter((o) => o.value === selected), ...all.filter((o) => o.value !== selected)];
  }, [selected, byDial, locale]);
  const s = useSuggestions({ options });
  const id = useId();
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") s.move(1);
    else if (e.key === "ArrowUp") s.move(-1);
    else if (e.key === "Enter") {
      if (s.results[s.active]) onPick(s.results[s.active].value);
    } else return;
    e.preventDefault();
  };
  return (
    <>
      <div className="phone-input__search">
        {/* The hint and error of a surrounding Field belong to the number, not to this search. */}
        <Input size="sm" icon="search" placeholder={t.searchCountries} aria-label={t.searchCountries} autoComplete="off" aria-describedby={undefined} aria-invalid={undefined} {...comboboxProps(id, true, s.active, s.count)} value={s.query} onChange={(e) => { s.setQuery(e.target.value); setByDial(/\d/.test(e.target.value)); }} onKeyDown={onKeyDown} />
      </div>
      <div className="phone-input__list">
        <SuggestionMenu id={id} results={s.results} active={s.active} loading={false} canCreate={false} query={s.query} isSelected={(o) => o.value === selected} onPick={(o) => onPick(o.value)} onHover={s.setActive} emptyText={t.noCountry} />
      </div>
    </>
  );
}

/** Caret position in formatted text with `after` digits to its right. */
function caretBefore(text: string, after: number) {
  let i = text.length;
  while (i > 0 && after > 0) if (/\d/.test(text[--i])) after--;
  // Step back over punctuation, so the caret sits right after the digit it follows.
  while (i > 0 && i < text.length && !/\d/.test(text[i - 1])) i--;
  return i;
}

export type PhoneInputProps = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "leading" | "prepend" | "icon" | "wrap" | "containerRef" | "containerStyle" | "ref"> & {
  /** E.164: "+14155550123". Empty string when there is no number. */
  value?: string;
  defaultValue?: string;
  /** `validity` says what is wrong with the number, for Field's error; null when it is fine or empty. */
  onChange?: (value: string, details: { country: string; validity: PhoneValidity | null }) => void;
  /** Two-letter code of the country to start with. Also settles which country a shared dial code means (US and CA are both +1). */
  defaultCountry?: string;
};

/**
 * A phone number field with a country picker in front. It formats the number the way the country
 * writes it while typing, and typing or pasting a number with + picks the country. The value is
 * E.164; with `name`, that is also what a form submits.
 */
export function PhoneInput({ value: valueProp, defaultValue = "", onChange, defaultCountry = "US", name, size = "md", disabled, placeholder, className, ...rest }: PhoneInputProps) {
  const t = useLabels();
  const locale = useProvidedLocale() ?? "en";
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp ?? valueState;
  const [preferred, setPreferred] = useState(() => phoneCountry(defaultCountry));
  const { country, national } = splitPhone(value, preferred);
  // A "+…" being typed that doesn't match a dial code yet.
  const [pending, setPending] = useState<string | null>(null);
  const text = pending ?? formatNational(country.code, national);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Formatting rewrites the text, so the caret goes back to where it was among the digits.
  const [caret, setCaret] = useState<{ after: number } | null>(null);
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!caret || !el || document.activeElement !== el) return;
    const at = caretBefore(el.value, caret.after);
    el.setSelectionRange(at, at);
  }, [caret]);

  const change = (next: PhoneCountry, digits: string) => {
    setPending(null);
    setPreferred(next);
    const nextValue = digits ? `+${next.dial}${digits}` : "";
    if (nextValue === value) return;
    setValueState(nextValue);
    onChange?.(nextValue, { country: next.code, validity: phoneValidity(nextValue, next.code) });
  };

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    // 00 is how most countries dial the +.
    const raw = e.target.value.trimStart().replace(/^00/, "+");
    let digits = phoneDigits(raw);
    let after = phoneDigits(e.target.value.slice(e.target.selectionStart ?? undefined)).length;
    if (raw.startsWith("+")) {
      setCaret({ after });
      const found = detectCountry(digits);
      if (!found) {
        change(country, "");
        setPending(`+${digits}`);
        return;
      }
      const next = found.dial === country.dial ? country : found;
      return change(next, stripTrunk(next, digits.slice(next.dial.length)));
    }
    // Deleting a space or bracket deletes the digit next to it; otherwise formatting would just put it back.
    const inputType = (e.nativeEvent as InputEvent).inputType;
    if (pending === null && digits === national) {
      const at = digits.length - after;
      if (inputType === "deleteContentBackward" && at > 0) digits = digits.slice(0, at - 1) + digits.slice(at);
      else if (inputType === "deleteContentForward" && after > 0) {
        digits = digits.slice(0, at) + digits.slice(at + 1);
        after--;
      }
    }
    setCaret({ after });
    change(country, stripTrunk(country, digits));
  };

  const pick = (code: string, close: () => void) => {
    change(phoneCountry(code), national);
    close();
    inputRef.current?.focus();
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      className={cx("phone-input", className)}
      panelClassName="phone-input__panel"
      panelLabel={t.chooseCountry}
      trigger={({ style, ...props }) => (
        <>
          <Input
            autoComplete="tel"
            {...rest}
            ref={inputRef}
            type="tel"
            dir="ltr"
            size={size}
            disabled={disabled}
            className="phone-input__field"
            containerStyle={style as CSSProperties}
            placeholder={placeholder ?? phoneExample(country.code)}
            value={text}
            onChange={onInput}
            leading={
              <Button {...props} size={size === "lg" ? "md" : size === "md" ? "sm" : size} variant="ghost" trailingIcon="chevronDown" disabled={disabled} aria-label={t.countryButton(countryName(country.code, locale), `+${country.dial}`)} className="phone-input__country">
                <span className="phone-input__flag">{flagEmoji(country.code)}</span> <bdi>+{country.dial}</bdi>
              </Button>
            }
          />
          {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
        </>
      )}
      content={(close) => <CountryList locale={locale} selected={country.code} onPick={(code) => pick(code, close)} />}
    />
  );
}
