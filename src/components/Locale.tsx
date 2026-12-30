"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ElementType, type ReactNode } from "react";
import { localeWeekStart, regionWeekStart } from "./dates";
import { englishLabels, type Labels } from "./labels";

const LocaleContext = createContext<{ locale?: string; labels: Labels }>({ labels: englishLabels });

export type LocaleProviderProps = {
  /** BCP 47 locale for dates, numbers, country names and the first day of the week: "pt-PT". */
  locale?: string;
  /** Texts to replace; the rest stay as they were. Import a whole dictionary (`uizg/locales/pt-PT`) or write some of them. */
  labels?: Partial<Labels>;
  children: ReactNode;
};

/**
 * Sets the language of every component below it. A component's own prop wins over the provider, and the provider
 * over the English default. Providers nest: an inner one only changes what it is given.
 */
export function LocaleProvider({ locale, labels, children }: LocaleProviderProps) {
  const outer = useContext(LocaleContext);
  const value = useMemo(
    () => ({
      locale: locale ?? outer.locale,
      labels: labels ? { ...outer.labels, ...Object.fromEntries(Object.entries(labels).filter(([, label]) => label !== undefined)) } : outer.labels,
    }),
    [locale, labels, outer],
  );
  return <LocaleContext value={value}>{children}</LocaleContext>;
}

/** The built-in texts in the provider's language, or in English. */
export const useLabels = () => useContext(LocaleContext).labels;

/** The provider's locale, or undefined to keep a component's own default. */
export const useProvidedLocale = () => useContext(LocaleContext).locale;

const noSubscribe = () => () => {};
/** The given locale, the provider's, or the browser's. For the browser's, the server renders en-US and the client corrects it after hydration. */
export function useLocale(locale?: string) {
  const provided = useProvidedLocale();
  const auto = useSyncExternalStore(noSubscribe, () => navigator.language, () => "en-US");
  return locale ?? provided ?? auto;
}

/** First day of the week, 0 for Sunday. Under a provider with a locale it follows what the region uses; without one, only what Intl says, as before. */
export function useWeekStart(locale: string, own?: number) {
  const provided = useProvidedLocale();
  return own ?? (provided ? regionWeekStart(locale) : localeWeekStart(locale));
}

/** Formats numbers with up to `digits` decimals in the provider's locale, or the browser's. */
export function useNumberFormat(digits = 2) {
  const locale = useProvidedLocale();
  return useCallback((n: number) => n.toLocaleString(locale, { maximumFractionDigits: digits }), [locale, digits]);
}

type TextLabel = { [K in keyof Labels]-?: Labels[K] extends string ? K : never }[keyof Labels];
/** An element or client component whose accessible name defaults to one of the labels, for components that also render on the server. */
export function Labelled({ as: Tag, labelKey, "aria-label": own, ...rest }: { as: ElementType; labelKey: TextLabel; "aria-label"?: string } & Record<string, unknown>) {
  const labels = useLabels();
  return <Tag aria-label={own ?? labels[labelKey]} {...rest} />;
}
