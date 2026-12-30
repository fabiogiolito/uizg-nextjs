import { Text } from "@/components";
import { CodeBlock } from "@/components/CodeBlock";

const repo = "github:fabiogiolito/uizg-nextjs";

const steps: { title: string; note: string; code: string | string[]; language: "bash" | "tsx" | "css" }[] = [
  {
    title: "1. Install the package",
    note: "uizg ships TypeScript source, not a build. Install it from GitHub, or from a local checkout to edit both side by side.",
    code: `npm install ${repo}\n\n# or, from a local checkout (symlinked, edits show up on reload)\nnpm install ../uizg-nextjs`,
    language: "bash",
  },
  {
    title: "2. Transpile it in next.config.ts",
    note: "Next.js compiles the source through transpilePackages. The turbopack root is only needed for a local symlinked install.",
    code: `import type { NextConfig } from "next";\nimport path from "node:path";\n\nconst config: NextConfig = {\n  transpilePackages: ["uizg"],\n  // Local install only: Turbopack must see the sibling folder.\n  turbopack: { root: path.join(__dirname, "..") },\n};\nexport default config;`,
    language: "tsx",
  },
  {
    title: "3. Import tokens and styles",
    note: "In your global CSS, in this order. The components CSS includes the base reset, so no Tailwind or other reset is needed.",
    code: `@import "uizg/tokens.css";\n@import "uizg/styles.css";`,
    language: "css",
  },
  {
    title: "4. Load the fonts",
    note: "Tokens expect the Inter and IBM Plex Mono variables. Set them in your root layout.",
    code: `import { Inter, IBM_Plex_Mono } from "next/font/google";\n\nconst inter = Inter({ subsets: ["latin"], variable: "--font-inter" });\nconst plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ibm-plex-mono" });\n\n// <html className={\`\${inter.variable} \${plexMono.variable}\`}>`,
    language: "tsx",
  },
  {
    title: "5. Use components",
    note: "Every icon prop takes any Lucide icon name in camelCase.",
    code: `import { Button, Card, Input } from "uizg";\n\n<Card title="Sign in">\n  <Input placeholder="Email" />\n  <Button variant="fill" color="primary" icon="arrowRight">Continue</Button>\n</Card>`,
    language: "tsx",
  },
  {
    title: "6. Pick a theme",
    note: "Every color, size, radius and font is a CSS variable in tokens.css, so a theme is just different values. To use a built-in theme (Compact, Soft, Brutal, Roundy and the others) or make your own, open the theme editor from the button at the top right of any page here, pick or create a theme, adjust its tokens, then Download CSS. Save the file in your app and import it instead of uizg/tokens.css. For a few changes, keep uizg/tokens.css and override just those variables after it. Light and dark follow the system; set data-theme on <html> to force one.",
    code: [
      `/* A theme from the editor: replaces uizg/tokens.css */\n@import "./tokens-roundy.css";\n@import "uizg/styles.css";`,
      `/* Or keep the defaults and override a few tokens */\n@import "uizg/tokens.css";\n@import "uizg/styles.css";\n\n:root {\n  --color-primary: hsl(262 83% 60%);\n  --radius: 12px;\n  --font-size-base: 15px;\n}\n\n/* Tokens are variables, so they also work on one section */\n.marketing { --radius: 20px; }`,
      `/* Force a mode: <html data-theme="dark"> or data-theme="light" */`,
    ],
    language: "css",
  },
  {
    title: "7. Turn on touch mode (optional)",
    note: "One attribute on <html>. On touch screens, controls grow to 44px, and small and icon-only buttons keep their look but get a 44px hit area. Text in fields is at least 16px, so iOS Safari doesn't zoom in on focus. With a mouse nothing changes. The size is --touch-target.",
    code: `<html lang="en" data-touch="auto">`,
    language: "tsx",
  },
  {
    title: "8. Use another icon library (optional)",
    note: "Icons are Lucide by default. Any icon prop also takes an element, like icon={<Heart />} from Phosphor. To swap every icon, including chevrons, close buttons and checkmarks inside components, wrap your app in IconProvider and map names to your library. Names you don't map stay Lucide, and so do Select option icons. IconProvider is a client component, so put it in a \"use client\" file.",
    code: `"use client";\nimport { IconProvider } from "uizg";\nimport { CaretDown, X, Check, MagnifyingGlass } from "@phosphor-icons/react";\n\nconst phosphor = { chevronDown: CaretDown, x: X, check: Check, search: MagnifyingGlass };\n\nexport function Icons({ children }: { children: React.ReactNode }) {\n  return (\n    <IconProvider render={(name) => {\n      const Icon = phosphor[name as keyof typeof phosphor];\n      return Icon && <Icon />;\n    }}>\n      {children}\n    </IconProvider>\n  );\n}`,
    language: "tsx",
  },
];

const prompts: { title: string; note: string; prompt: string }[] = [
  {
    title: "Set up UIZG",
    note: "Installs and wires the package into an existing Next.js app.",
    prompt: `Install the uizg design system in this Next.js project:
1. Run \`npm install ${repo}\`.
2. Add \`transpilePackages: ["uizg"]\` to next.config.ts.
3. At the top of the global CSS, add \`@import "uizg/tokens.css";\` then \`@import "uizg/styles.css";\`.
4. In the root layout, load Inter (variable --font-inter) and IBM Plex Mono weights 400/500/600 (variable --font-ibm-plex-mono) with next/font/google and put both variable classes on <html>.
5. Remove any CSS reset or Tailwind preflight that conflicts; uizg includes its own reset.
Then render a uizg <Button> on the home page and confirm the app builds.`,
  },
  {
    title: "Build with UIZG",
    note: "Point the agent at the components before it writes any UI.",
    prompt: `Build this UI with the uizg design system, which is already installed.
Before writing code, read node_modules/uizg/src/components/index.ts for the list of components, and open each component file you use to check its props.
Rules:
- Import components from "uizg". Don't create a new component when a uizg one fits.
- Style with uizg's CSS variables from node_modules/uizg/public/tokens.css (--space-*, --color-*, --font-size-*, --radius-*). No hardcoded colors, sizes or spacing, and no Tailwind.
- Icons: pass a Lucide icon name in camelCase to the icon prop (e.g. "circlePlus").
- Prop names mean the same thing on every component: icon / trailingIcon take an icon; leading / trailing take any content at the start or end inside the component; prepend / append are boxed addons joined to a field; actions holds buttons; description is secondary text under a title, hint is help text under a field.
- Lay out pages with Frame, Card, Split and SideNav before reaching for custom CSS.`,
  },
  {
    title: "Migrate to UIZG",
    note: "Replace existing hand-rolled or third-party UI with uizg.",
    prompt: `Migrate this app's UI to the uizg design system (already installed).
Read node_modules/uizg/src/components/index.ts to see what exists. Then, one screen at a time:
- Replace buttons, inputs, selects, modals, menus, tabs, tables, toasts and tooltips with their uizg equivalents.
- Replace hardcoded colors, spacing and font sizes with uizg tokens from node_modules/uizg/public/tokens.css.
- Delete components and CSS that uizg now covers.
Keep behavior identical. After each screen, run the build and list anything uizg doesn't cover instead of inventing a workaround.`,
  },
  {
    title: "Add to AGENTS.md",
    note: "Paste into AGENTS.md or CLAUDE.md so every future session follows it.",
    prompt: `## UI
This project uses the uizg design system (package "uizg").
- Components: import from "uizg". The full list is in node_modules/uizg/src/components/index.ts; read a component's file for its props before using it.
- Styling: use the CSS variables from node_modules/uizg/public/tokens.css. Never hardcode colors, spacing, radii or font sizes.
- Icons: any Lucide icon name in camelCase on the icon prop.
- Prop names mean the same thing on every component: icon / trailingIcon take an icon; leading / trailing take any content at the start or end inside the component; prepend / append are boxed addons joined to a field; actions holds buttons; description is secondary text under a title, hint is help text under a field.
- Prefer composing uizg components over writing new ones. If something is missing, say so rather than building a lookalike.`,
  },
];

export default function InstallPage() {
  return (
    <>
      <header className="docs__header">
        <Text size="display">Install</Text>
        <Text size="lg" tone="muted" relaxed>
          Add uizg to a Next.js 16+ app with React 19. Follow the steps yourself, or copy a prompt below and hand it to your coding agent.
        </Text>
      </header>

      {steps.map((s) => (
        <section key={s.title} className="docs__section">
          <h2 className="docs__section-title">{s.title}</h2>
          <Text tone="muted" relaxed>{s.note}</Text>
          {[s.code].flat().map((c) => <CodeBlock key={c} code={c} language={s.language} />)}
        </section>
      ))}

      <header className="docs__header">
        <Text size="title">Prompts for your agent</Text>
        <Text tone="muted" relaxed>Copy one into Claude Code, Cursor, Codex or any coding agent.</Text>
      </header>

      {prompts.map((p) => (
        <section key={p.title} className="docs__section">
          <h2 className="docs__section-title">{p.title}</h2>
          <Text tone="muted" relaxed>{p.note}</Text>
          <CodeBlock code={p.prompt} language="bash" />
        </section>
      ))}
    </>
  );
}
