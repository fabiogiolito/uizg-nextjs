"use client";

import { useState } from "react";
import {
  Button, Checkbox, CodeBlock, ColorPicker, ContextMenu, DocumentTabs, EmptyState, Inspector, InspectorRow, InspectorSection, Kbd, ListDivider, ListItem, MenuBar, NumberInput, Pane, Panes, Segmented, Select, Slider,
  StatusBar, StatusBarItem, Swatch, Switch, Tabs, Text, TitleBar, ToggleButton, Toolbar, ToolbarGroup, Tooltip, Tree, toast, type TreeNode,
} from "@/components";
import { appMenus } from "../kitchen-sink/sample";
import css from "./sample-screens.module.css";

type Look = { size: number; radius: number; pad: number; align: "left" | "center" | "right"; shade: number; opacity: number; visible: boolean; color: string };
const layers: TreeNode[] = [
  { id: "poster", label: "Poster", icon: "frame", children: [
    { id: "photo", label: "Photo", icon: "image" },
    { id: "text", label: "Text", icon: "group", children: [{ id: "headline", label: "Headline", icon: "type" }, { id: "line", label: "Dates", icon: "type" }] },
    { id: "button", label: "Button", icon: "squareDashed" },
  ] },
  { id: "story", label: "Story", icon: "frame", children: [{ id: "story-photo", label: "Photo", icon: "image" }] },
];
const files = [{ value: "spring", label: "Spring poster", icon: "frame" as const, dirty: true }, { value: "menu", label: "Tasting menu", icon: "frame" as const }, { value: "labels", label: "Bag labels", icon: "frame" as const }];
const tools = [["select", "mousePointer2", "Select", "V"], ["frame", "frame", "Frame", "F"], ["shape", "square", "Shape", "R"], ["pen", "penTool", "Pen", "P"], ["text", "type", "Text", "T"], ["comment", "messageCircle", "Comment", "C"]] as const;

export function Editor() {
  const [open, setOpen] = useState(files);
  const [file, setFile] = useState("spring");
  const [selected, setSelected] = useState<string | null>("headline");
  const [tool, setTool] = useState("select");
  const [sidebar, setSidebar] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [left, setLeft] = useState("layers");
  const [look, setLook] = useState<Look>({ size: 44, radius: 12, pad: 32, align: "left", shade: 45, opacity: 100, visible: true, color: "hsl(0 0% 100%)" });
  const set = <K extends keyof Look>(key: K) => (v: Look[K] | null) => v !== null && setLook((l) => ({ ...l, [key]: v }));
  const close = (id: string) => { const rest = open.filter((f) => f.value !== id); setOpen(rest); if (id === file) setFile(rest[0]?.value ?? ""); };
  const outline = (id: string) => (selected === id ? { outline: "2px solid var(--color-primary)", outlineOffset: 4 } : undefined);
  const code = `.headline {\n  color: ${look.color};\n  font-size: ${look.size}px;\n  text-align: ${look.align};\n  opacity: ${look.opacity / 100};\n}\n\n.poster {\n  padding: ${look.pad}px;\n  border-radius: ${look.radius}px;\n}`;

  return (
    <div className={css.column}>
      <TitleBar
        trafficLights="show"
        leading={<><ToggleButton size="sm" variant="ghost" icon="panelLeft" aria-label="Sidebar" pressed={!sidebar} onPressedChange={(on) => setSidebar(!on)} /><MenuBar aria-label="Paperboard" menus={appMenus} /></>}
        title="Paperboard"
        trailing={<><Button size="sm" variant="ghost" icon="play" aria-label="Preview" onClick={() => toast("Preview")} /><Button size="sm" variant="fill" color="primary" onClick={() => toast("Link copied")}>Share</Button></>}
      />
      <DocumentTabs aria-label="Open files" items={open} value={file} onChange={setFile} onClose={close} onReorder={(ids) => setOpen(ids.map((id) => open.find((f) => f.value === id)!))} onAdd={() => { const value = `new-${open.length}-${file}`; setOpen([...open, { value, label: "Untitled", icon: "frame", dirty: true }]); setFile(value); }} />
      <div className={css.fill}>
        <Panes>
          <Pane id="paper-layers" label="Layers" defaultSize={18} min={170} max={340} collapsible collapsed={sidebar} onCollapsedChange={setSidebar}>
            <div className="stack" style={{ padding: "var(--space-3)" }}>
              <Tabs size="sm" block aria-label="Sidebar" value={left} onChange={setLeft} items={[{ value: "layers", label: "Layers" }, { value: "colors", label: "Colors" }]} />
              {left === "layers"
                ? (
                  <ContextMenu menu={<><ListItem icon="copy" label="Duplicate" trailing={<Kbd keys={["⌘", "D"]} />} /><ListItem icon="group" label="Group" trailing={<Kbd keys={["⌘", "G"]} />} /><ListDivider /><ListItem icon="trash" label="Delete" danger /></>}>
                    <Tree aria-label="Layers" items={layers} selected={selected} onSelect={setSelected} defaultExpanded={["poster", "text", "story"]} />
                  </ContextMenu>
                )
                : <div className="stack stack--tight">{[["hsl(210 90% 42%)", "Fjord"], ["hsl(355 75% 48%)", "Berry"], ["hsl(35 60% 52%)", "Heather"], ["hsl(200 12% 45%)", "Granite"]].map(([color, name]) => <Swatch key={name} size="sm" color={color} name={name} />)}</div>}
            </div>
          </Pane>
          <Pane id="paper-canvas" label="Canvas" min={420}>
            <Panes direction="vertical">
              <Pane id="paper-board" label="Artboard" min={260}>
                <div style={{ position: "relative", height: "100%", background: "var(--color-surface-hover)" }}>
                  {file ? (
                    <div style={{ height: "100%", display: "grid", placeItems: "center", overflow: "auto", paddingBottom: "var(--space-12)" }}>
                      <div onClick={() => setSelected("poster")} style={{ position: "relative", width: 560, height: 420, scale: String(zoom / 100), overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 12, padding: look.pad, borderRadius: look.radius, color: "#fff", textAlign: look.align, boxShadow: "var(--shadow-lg)", ...outline("poster") }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/images/fjord.jpg" alt="A fjord seen from a cliff" className={css.photo} style={{ position: "absolute", inset: 0 }} />
                        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(transparent 20%, rgb(0 0 0 / ${look.shade / 60}))` }} />
                        {look.visible && <div onClick={(e) => { e.stopPropagation(); setSelected("headline"); }} style={{ position: "relative", fontSize: look.size, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.02em", color: look.color, opacity: look.opacity / 100, ...outline("headline") }}>Coffee at the edge of the map</div>}
                        <div onClick={(e) => { e.stopPropagation(); setSelected("line"); }} style={{ position: "relative", fontSize: 16, ...outline("line") }}>Tastings above the fjord, 4 to 12 June</div>
                      </div>
                    </div>
                  ) : <div style={{ height: "100%", display: "grid", placeItems: "center" }}><EmptyState icon="frame" title="No open files" actions={<Button onClick={() => { setOpen(files); setFile("spring"); }}>Reopen files</Button>} /></div>}
                  <div style={{ position: "absolute", insetInline: 0, bottom: "var(--space-4)", display: "flex", justifyContent: "center", pointerEvents: "none" }}>
                    <Toolbar aria-label="Tools" className={css.live}>
                      <ToolbarGroup>{tools.map(([id, icon, label, key]) => <Tooltip key={id} content={<>{label} <Kbd>{key}</Kbd></>}><ToggleButton variant="ghost" icon={icon} aria-label={label} pressed={tool === id} onPressedChange={() => setTool(id)} /></Tooltip>)}</ToolbarGroup>
                      <ToolbarGroup><Button variant="ghost" icon="undo2" aria-label="Undo" /><Button variant="ghost" icon="redo2" aria-label="Redo" disabled /></ToolbarGroup>
                    </Toolbar>
                  </div>
                </div>
              </Pane>
              <Pane id="paper-code" label="Code" defaultSize={36} min={90} collapsible>
                <div style={{ padding: "var(--space-3)" }}><CodeBlock language="css" code={code} /></div>
              </Pane>
            </Panes>
          </Pane>
          <Pane id="paper-inspector" label="Inspector" defaultSize={22} min={230} max={360} collapsible>
            <Inspector aria-label="Properties" className={css.inspector}>
              <InspectorSection title="Text" actions={<Button size="sm" variant="ghost" icon="more" aria-label="Text options" />}>
                <InspectorRow label="Font"><Select size="xs" aria-label="Font" defaultValue="inter" options={[{ value: "inter", label: "Inter" }, { value: "plex", label: "IBM Plex Mono" }]} /></InspectorRow>
                <InspectorRow label="Size"><NumberInput size="xs" hideStepper icon="aLargeSmall" aria-label="Font size" value={look.size} onValueChange={set("size")} min={12} max={72} unit="px" /></InspectorRow>
                <InspectorRow label="Align"><Segmented size="xs" block aria-label="Align" value={look.align} onChange={(v) => set("align")(v as Look["align"])} items={[{ value: "left", icon: "alignLeft", title: "Left" }, { value: "center", icon: "alignCenter", title: "Center" }, { value: "right", icon: "alignRight", title: "Right" }]} /></InspectorRow>
                <InspectorRow label="Color"><ColorPicker size="xs" align="right" defaultValue={{ h: 0, s: 0, l: 100, a: 100 }} onChange={(_, color) => set("color")(color)} /></InspectorRow>
              </InspectorSection>
              <InspectorSection title="Layer">
                <InspectorRow label="Blend"><Select size="xs" aria-label="Blend mode" defaultValue="normal" options={["Normal", "Multiply", "Screen"].map((v) => ({ value: v.toLowerCase(), label: v }))} /></InspectorRow>
                <InspectorRow label="Opacity"><NumberInput size="xs" hideStepper icon="blend" aria-label="Opacity" value={look.opacity} onValueChange={set("opacity")} min={0} max={100} unit="%" /></InspectorRow>
                <InspectorRow label="Visible"><div><Switch size="sm" aria-label="Visible" checked={look.visible} onChange={(e) => set("visible")(e.target.checked)} /></div></InspectorRow>
                <InspectorRow label="Clip"><div><Checkbox size="sm" aria-label="Clip content" defaultChecked /></div></InspectorRow>
              </InspectorSection>
              <InspectorSection title="Poster">
                <InspectorRow label="Size"><NumberInput size="xs" hideStepper leading="W" defaultValue={560} /><NumberInput size="xs" hideStepper leading="H" defaultValue={420} /></InspectorRow>
                <InspectorRow label="Padding"><NumberInput size="xs" hideStepper icon="square" aria-label="Padding" value={look.pad} onValueChange={set("pad")} min={0} max={80} /></InspectorRow>
                <InspectorRow label="Radius"><NumberInput size="xs" hideStepper icon="squareRoundCorner" aria-label="Corner radius" value={look.radius} onValueChange={set("radius")} min={0} max={80} /></InspectorRow>
                <InspectorRow label="Shade"><Slider size="sm" aria-label="Shade" value={look.shade} onChange={(v: number) => set("shade")(v)} min={0} max={60} /></InspectorRow>
              </InspectorSection>
              <InspectorSection title="Export" actions={<Button size="sm" variant="ghost" icon="plus" aria-label="Add export" />}>
                <InspectorRow label="Format"><Select size="xs" aria-label="Format" defaultValue="png2" options={[{ value: "png1", label: "PNG, 1x" }, { value: "png2", label: "PNG, 2x" }, { value: "svg", label: "SVG" }]} /></InspectorRow>
                <InspectorRow><Button size="sm" block icon="download" onClick={() => toast("Exported")}>Export poster</Button></InspectorRow>
              </InspectorSection>
            </Inspector>
          </Pane>
        </Panes>
      </div>
      <StatusBar trailing={<><StatusBarItem>560 × 420</StatusBarItem><StatusBarItem icon="zoomIn" onClick={() => setZoom((z) => (z >= 120 ? 80 : z + 20))}>{zoom}%</StatusBarItem></>}>
        <StatusBarItem icon="cloud" color="success">Saved</StatusBarItem>
        <StatusBarItem icon="messageCircle">2 comments</StatusBarItem>
        <Text as="span" size="xs" tone="muted" style={{ alignSelf: "center" }}>{selected ? `Selected: ${selected}` : "Nothing selected"}</Text>
      </StatusBar>
    </div>
  );
}
