import { CodeBlock, Text } from "@/components";
import { LocalizationDemo } from "./demo";

const sections: { title: string; note: string; code?: string }[] = [
  {
    title: "Wrap your app",
    note: "LocaleProvider sets the locale (dates, numbers, country names, first day of the week) and the texts components write themselves: button names, placeholders, empty states and what screen readers hear. The labels include functions, which can't be passed from a server component, so put it in a \"use client\" file. Set the language on <html> too.",
    code: `// app/locale.tsx\n"use client";\nimport { LocaleProvider } from "uizg";\nimport { ptPT } from "uizg/locales/pt-PT";\n\nexport function Locale({ children }: { children: React.ReactNode }) {\n  return <LocaleProvider locale="pt-PT" labels={ptPT}>{children}</LocaleProvider>;\n}\n\n// app/layout.tsx\n<html lang="pt-PT">\n  <body><Locale>{children}</Locale></body>\n</html>`,
  },
  {
    title: "What wins",
    note: "The component's own prop, then the nearest provider, then the English default. Without a provider everything stays in English, with the browser's date and number formats.",
    code: `<LocaleProvider locale="pt-PT" labels={ptPT}>\n  <DatePicker />                              {/* "Escolha uma data" */}\n  <DatePicker placeholder="Data de entrega" /> {/* "Data de entrega" */}\n  <DatePicker locale="en-GB" />               {/* dates in British English */}\n</LocaleProvider>`,
  },
  {
    title: "Change a few texts, or add a language",
    note: "labels takes any part of the Labels type; the rest stays as it was, so providers can be nested. Labels with values in them are functions, to put the words in any order and pick the plural. For a whole language, type the object Required<Labels> and TypeScript lists what is missing.",
    code: `<LocaleProvider labels={{\n  close: "Done",\n  page: (n) => \`Sheet \${n}\`,\n  selectedCount: (n) => (n === 1 ? "1 choice" : \`\${n} choices\`),\n}}>`,
  },
  {
    title: "In your own components",
    note: "useLabels() returns the texts in the provider's language and useLocale() its locale, or the browser's.",
    code: `const t = useLabels();\nconst locale = useLocale();\n\n<Button icon="x" aria-label={t.close} />\n<Text>{date.toLocaleDateString(locale)}</Text>`,
  },
  {
    title: "First day of the week",
    note: "Calendars start on the day usual in the provider's region: Sunday in the US, Monday in most of Europe. Portugal starts on Monday, although browsers' own data says Sunday, so a locale prop without a provider still gives Sunday there. weekStartsOn overrides it.",
  },
];

export default function LocalizationPage() {
  return (
    <>
      <header className="docs__header">
        <Text size="display">Localization</Text>
        <Text size="lg" tone="muted" relaxed>Every built-in text can be translated in one place. European Portuguese is included.</Text>
      </header>
      {sections.map((s) => (
        <section key={s.title} className="docs__section">
          <h2 className="docs__section-title">{s.title}</h2>
          <Text tone="muted" relaxed>{s.note}</Text>
          {s.code && <CodeBlock code={s.code} language="tsx" />}
        </section>
      ))}
      <header className="docs__header">
        <Text size="title">In European Portuguese</Text>
        <Text tone="muted" relaxed>The content is Portuguese either way. Switch the provider off to see which texts come from the components.</Text>
      </header>
      <LocalizationDemo />
    </>
  );
}
