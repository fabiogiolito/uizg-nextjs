import { Kbd, ListDivider, ListItem, SubMenu, toast, type MenuBarMenu } from "@/components";

const item = (label: string, ...keys: string[]) => <ListItem label={label} trailing={keys.length ? <Kbd keys={keys} /> : undefined} onClick={() => toast(label)} />;

export const appMenus: MenuBarMenu[] = [
  { label: "File", children: <>{item("New", "⌘", "N")}{item("Open…", "⌘", "O")}<SubMenu label="Open recent">{item("Quarterly report")}{item("Roadmap")}</SubMenu><ListDivider />{item("Save", "⌘", "S")}</> },
  { label: "Edit", children: <>{item("Undo", "⌘", "Z")}<ListItem label="Redo" disabled trailing={<Kbd keys={["⇧", "⌘", "Z"]} />} /><ListDivider />{item("Copy", "⌘", "C")}{item("Paste", "⌘", "V")}</> },
  { label: "View", children: <>{item("Toggle sidebar", "⌘", "B")}{item("Zoom in", "⌘", "+")}{item("Zoom out", "⌘", "−")}</> },
  { label: "Help", children: <>{item("Documentation")}{item("Keyboard shortcuts", "⌘", "/")}</> },
];
