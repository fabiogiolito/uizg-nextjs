import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { DocsNav } from "@/docs/DocsNav";
import { ThemePanel } from "@/docs/ThemePanel";
import { getDarkTokens, getPanelThemeCss, getTokens } from "@/docs/css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ibm-plex-mono" });

export const metadata: Metadata = { title: "uizg", description: "Design system documentation" };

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
          <DocsNav />
          <main className="docs__main">{children}</main>
        </div>
        <style dangerouslySetInnerHTML={{ __html: getPanelThemeCss() }} />
        <ThemePanel tokens={getTokens()} dark={Object.keys(getDarkTokens())} />
      </body>
    </html>
  );
}
