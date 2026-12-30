"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar, NavbarLink } from "@/components/Navbar";
import { ThemePanelButton } from "./ThemePanel";

// Components are reached from the bento grid on the home page; the bar holds the rest.
const pages = [{ href: "/sample-screens", label: "Sample screens" }, { href: "/install", label: "Install" }, { href: "/tokens", label: "Design tokens" }, { href: "/localization", label: "Localization" }, { href: "/kitchen-sink", label: "Kitchen sink" }];

export function DocsNav() {
  const path = usePathname();
  return (
    <Navbar sticky aria-label="Documentation" brand={<Link href="/">uizg</Link>} actions={<ThemePanelButton />}>
      {pages.map((p) => <NavbarLink key={p.href} as={Link} href={p.href} current={path.startsWith(p.href)}>{p.label}</NavbarLink>)}
    </Navbar>
  );
}
