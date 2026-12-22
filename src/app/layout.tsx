import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { ThemePanel } from "@/docs/ThemePanel";
import { getDarkTokens, getPanelThemeCss, getTokens } from "@/docs/css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ibm-plex-mono" });

export const metadata: Metadata = { title: "uizg", description: "Design system documentation" };

// Components are reached from the bento grid on the home page; the bar holds the rest.
const pages = [{ href: "/install", label: "Install" }, { href: "/tokens", label: "Design tokens" }, { href: "/kitchen-sink", label: "Kitchen sink" }];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${plexMono.variable}`}>
      <head>
        {/* Served as-is on purpose: the bundler would rewrite hsl() values to hex and drop the background hue. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/tokens.css" />
      </head>
      <body>
        <div className="docs">
          <nav className="docs__bar" aria-label="Documentation">
            <Link href="/" className="docs__brand">uizg</Link>
            {pages.map((p) => <Link key={p.href} href={p.href} className="docs__bar-link">{p.label}</Link>)}
          </nav>
          <main className="docs__main">{children}</main>
        </div>
        <style dangerouslySetInnerHTML={{ __html: getPanelThemeCss() }} />
        <ThemePanel tokens={getTokens()} dark={Object.keys(getDarkTokens())} />
      </body>
    </html>
  );
}
