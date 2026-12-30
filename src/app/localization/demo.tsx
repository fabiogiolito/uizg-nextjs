"use client";

import { useState, type ReactNode } from "react";
import {
  ActionBar, ActivityFeed, AreaChart, AttachmentList, AudioPlayer, Autocomplete, AvatarGroup, AvatarInput, Avatar, Banner, BarChart, Board, BoardColumn, BoardItem, Breadcrumbs, Button, Calendar, Carousel, Chat,
  CircularProgress, Citations, CodeBlock, ColorPicker, CommandPalette, CompareSlider, Composer, ConfirmDialog, ContextMenu, CopyButton, DateAvatar, DatePicker, DateRangePicker, dateRangePresets, DocumentTabs, DonutChart, Drawer, DropZone,
  EmojiInput, EventCalendar, Feedback, Field, FilterBar, FunnelChart, Gauge, Heatmap, HeatmapTable, ImageCropper, ImageViewer, LineChart, List, ListItem, LocaleProvider, MailCompose, Markdown, Marquee, MemberList, Modal, Navbar, NavbarLink,
  NotificationCenter, NumberInput, OneTimeCodeInput, Pagination, Pane, Panes, PasswordInput, PhoneInput, PlanCard, Progress, QuantityStepper, Questionnaire, Rating, Reactions, RelativeTime, ScatterChart, Segmented, SideNav, Slider,
  SortableList, Sparkline, Spinner, StatTile, Steps, Table, TaskList, Text, TimePicker, Timeline, TitleBar, toast, Toaster, Token, TokenInput, Tour, VideoPlayer, Waveform, type Filter, type TimelineItem,
} from "@/components";
import { ptPT } from "@/components/locales/pt-PT";
import { Example, Grid } from "../kitchen-sink/lib";

const now = new Date(2026, 2, 12, 15, 30);
const at = (day: number, hour = 9, minute = 0) => new Date(2026, 2, day, hour, minute);
const ada = { name: "Ana Lopes" };
const rui = { name: "Rui Matos" };
const roles = [{ value: "admin", label: "Administração" }, { value: "member", label: "Membro" }];
const months = [["jan", 12400.5, 8200], ["fev", 15200, 9100], ["mar", 14100, 9900], ["abr", 18350, 11200]].map(([mes, loja, online]) => ({ mes, loja, online }));
const series = [{ key: "loja", label: "Loja" }, { key: "online", label: "Em linha" }];
const files = [{ id: "a", type: "file" as const, name: "menu.pdf", size: "120 KB" }, { id: "b", type: "file" as const, name: "fotos.zip", size: "4 MB", uploading: 40 }, { id: "c", type: "file" as const, name: "notas.txt", error: "Sem ligação" }];
const cafes = [{ value: "bica", label: "Bica" }, { value: "galao", label: "Galão" }, { value: "meia", label: "Meia de leite" }];
const fields = [{ key: "estado", label: "Estado", options: [{ value: "a", label: "Aberta" }, { value: "p", label: "Paga" }, { value: "x", label: "Anulada" }] }, { key: "loja", label: "Loja", options: [{ value: "l", label: "Lisboa" }] }];
const slide = (text: string) => <div style={{ padding: "var(--space-8)", background: "var(--color-surface)", textAlign: "center" }}><Text>{text}</Text></div>;

function TypedDate() {
  const [date, setDate] = useState<Date | null>(null);
  const [error, setError] = useState<string>();
  return <Field label="Abertura" error={!!error} hint={error ?? "De 12 a 31 de março"}><DatePicker editable time min={at(12)} max={at(31)} today={now} isDateDisabled={(d) => d.getDay() === 0} value={date} onChange={(d, { message }) => { setDate(d); setError(message); }} /></Field>;
}

function TypedDates() {
  const [errors, setErrors] = useState<{ start?: string; end?: string }>({});
  return <Field label="Datas do menu"><DateRangePicker editable today={now} errors={errors} onChange={(_, { start, end }) => setErrors({ start: start.message, end: end.message })} /></Field>;
}

function Fields() {
  const [filters, setFilters] = useState<Filter[]>([{ field: "estado", values: ["a", "p", "x"] }]);
  const [search, setSearch] = useState("");
  return (
    <Grid>
      <Example title="PhoneInput"><PhoneInput aria-label="Telefone" defaultCountry="PT" defaultValue="+351912345678" /></Example>
      <Example title="DatePicker"><div className="row"><DatePicker /><DatePicker defaultValue={now} /></div></Example>
      <Example title="DatePicker, time"><DatePicker time /></Example>
      <Example title="DatePicker, editable"><TypedDate /></Example>
      <Example title="DateRangePicker"><DateRangePicker presets={dateRangePresets} /></Example>
      <Example title="DateRangePicker, editable"><TypedDates /></Example>
      <Example title="TimePicker"><TimePicker defaultValue="15:30" aria-label="Hora" /></Example>
      <Example title="NumberInput"><NumberInput aria-label="Peso" defaultValue={2.5} step={0.5} unit="kg" /></Example>
      <Example title="NumberInput, itemLabel"><NumberInput focusableStepper itemLabel="Taça de frango" defaultValue={2} min={1} max={12} /></Example>
      <Example title="QuantityStepper"><div className="row"><QuantityStepper itemLabel="Taça de frango" max={12} /><QuantityStepper itemLabel="Taça de salmão" defaultValue={2} max={12} /></div></Example>
      <Example title="NumberInput, mixed"><NumberInput aria-label="Largura" mixed /></Example>
      <Example title="PasswordInput"><PasswordInput aria-label="Palavra-passe" strength defaultValue="cafe-forte-2026" /></Example>
      <Example title="OneTimeCodeInput"><OneTimeCodeInput /></Example>
      <Example title="Autocomplete"><Autocomplete aria-label="Bebida" options={cafes} onCreate={() => {}} /></Example>
      <Example title="TokenInput"><TokenInput aria-label="Bebidas" options={cafes} defaultValue={[cafes[0]]} /></Example>
      <Example title="Slider"><Slider aria-label="Preço" defaultValue={[2, 8]} max={10} /></Example>
      <Example title="ColorPicker"><ColorPicker /></Example>
      <Example title="Rating"><Rating defaultValue={3.5} half /></Example>
      <Example title="AvatarInput, EmojiInput"><div className="row"><AvatarInput /><EmojiInput /></div></Example>
      <Example title="DropZone"><DropZone onFiles={() => {}} /></Example>
      <Example title="FilterBar"><FilterBar fields={fields} filters={filters} onChange={setFilters} search={search} onSearchChange={setSearch} /></Example>
      <Example title="Feedback, Reactions"><div className="row"><Feedback /><Reactions reactions={[{ emoji: "👍", count: 2, users: ["Ana", "Rui"] }]} onReact={() => {}} /></div></Example>
      <Example title="ImageCropper"><ImageCropper src="/images/valley.jpg" rotatable aspect="free" onChange={() => {}} /></Example>
    </Grid>
  );
}

function Overlays() {
  const [open, setOpen] = useState<"modal" | "drawer" | "confirm" | "commands" | "tour" | null>(null);
  const close = () => setOpen(null);
  return (
    <>
      <div className="row" id="l10n-overlays">
        <Button onClick={() => setOpen("modal")}>Modal</Button>
        <Button onClick={() => setOpen("drawer")}>Drawer</Button>
        <Button onClick={() => setOpen("confirm")}>ConfirmDialog</Button>
        <Button onClick={() => setOpen("commands")}>CommandPalette</Button>
        <Button onClick={() => setOpen("tour")}>Tour</Button>
        <Button onClick={() => { toast({ title: "Menu guardado.", description: "Já está visível na loja." }); toast("Encomenda enviada"); }}>Toast</Button>
        <NotificationCenter now={now} onReadAll={() => {}} onReadChange={() => {}} onDismiss={() => {}} notifications={[{ id: "1", actor: ada, title: "Ana Lopes respondeu", time: at(12, 14) }, { id: "2", icon: "package", title: "Encomenda entregue", time: at(9), read: true }]} />
        <ContextMenu menu={<ListItem label="Abrir" />}><Button variant="ghost">ContextMenu</Button></ContextMenu>
      </div>
      <Modal open={open === "modal"} onClose={close} title="Editar bebida">Texto da janela.</Modal>
      <Drawer open={open === "drawer"} onClose={close} title="Pormenores" resizable>Texto do painel.</Drawer>
      <ConfirmDialog open={open === "confirm"} onConfirm={close} onCancel={close} title="Eliminar a loja de Lisboa?" description="Não é possível anular." requireText="Lisboa" danger />
      <CommandPalette open={open === "commands"} onClose={close} commands={[{ id: "nova", label: "Nova encomenda", onSelect: close }]} />
      <Tour open={open === "tour"} onClose={close} steps={[{ target: "#l10n-overlays", title: "Janelas" }, { target: "#l10n-overlays", title: "Mais janelas" }]} />
    </>
  );
}

function Data() {
  const [page, setPage] = useState(3);
  const [list, setList] = useState(cafes);
  const [items, setItems] = useState<TimelineItem[]>([
    { id: "1", label: "Obras", group: "g", start: at(9), end: at(14), progress: 60 },
    { id: "2", label: "Mobiliário", group: "g", start: at(15), end: at(18), dependsOn: ["1"] },
    { id: "3", label: "Licença", start: at(3), end: at(6), due: at(5) },
    { id: "4", label: "Abertura", start: at(20), end: at(20) },
  ]);
  return (
    <Grid min={420}>
      <Example title="Table" scroll={420}>
        <Table columnMenu selectable rowKey={(r) => r.nome} rows={[{ nome: "Água", preco: 1.2 }, { nome: "Zimbro", preco: 4.5 }, { nome: "Bica", preco: 0.9 }]} columns={[{ key: "nome", header: "Bebida" }, { key: "preco", header: "Preço", align: "end", render: (r) => r.preco.toLocaleString("pt-PT", { style: "currency", currency: "EUR" }) }]} />
      </Example>
      <Example title="Pagination" scroll><div className="stack"><Pagination page={page} onPageChange={setPage} pageCount={12} /><Pagination variant="compact" page={page} onPageChange={setPage} total={1240} pageSize={25} /></div></Example>
      <Example title="SortableList"><SortableList aria-label="Bebidas" handle moveButtons items={list} getId={(c) => c.value} getLabel={(c) => c.label} onReorder={setList} renderItem={(c, { handleProps, moveButtons }) => <div className="row"><Button {...handleProps} /><span className="grow">{c.label}</span>{moveButtons}</div>} /></Example>
      <Example title="ActivityFeed"><ActivityFeed now={now} events={[{ id: "1", actor: ada, verb: "comentou", time: at(12, 15, 5) }, { id: "2", actor: rui, verb: "fechou a caixa", time: at(11, 19) }, { id: "3", icon: "package", verb: "Encomenda recebida", time: at(2) }]} /></Example>
      <Example title="RelativeTime, DateAvatar"><div className="row"><RelativeTime date={at(12, 15, 10)} now={now} /><RelativeTime date={at(12, 15, 10)} now={now} compact /><RelativeTime date={at(1)} now={now} /><DateAvatar date={now} /></div></Example>
      <Example title="MemberList"><MemberList roles={roles} currentUserId="1" members={[{ id: "1", name: "Ana Lopes", email: "ana@exemplo.pt", role: "admin" }, { id: "2", name: "Rui Matos", email: "rui@exemplo.pt", role: "member" }, { id: "3", email: "ines@exemplo.pt", role: "member", pending: true }]} onInvite={() => {}} onRemove={() => {}} onRoleChange={() => {}} onResend={() => {}} onRevoke={() => {}} /></Example>
      <Example title="Board" scroll><Board><BoardColumn id="a" title="Por fazer" count={1} collapsible><BoardItem id="1" label="Encomendar leite" /></BoardColumn><BoardColumn id="b" title="Feito" collapsible defaultCollapsed>{null}</BoardColumn></Board></Example>
      <Example title="PlanCard"><PlanCard name="Equipa" price="12 €" period="por mês" highlighted features={["10 lojas", { label: "Suporte dedicado", included: false }]} /></Example>
      <Example title="PlanCard, current"><PlanCard name="Base" price="0 €" current features={["1 loja"]} /></Example>
      <div style={{ gridColumn: "1 / -1", minWidth: 0 }}><Example title="Timeline" scroll={360}><Timeline items={items} onChange={setItems} groups={[{ id: "g", label: "Loja nova" }]} defaultDate={now} defaultView="month" /></Example></div>
      <div style={{ gridColumn: "1 / -1", minWidth: 0 }}><Example title="EventCalendar" scroll={360}><EventCalendar defaultDate={now} onRangeSelect={() => {}} events={[{ id: "1", title: "Prova de café", start: at(12, 10), end: at(12, 11) }, { id: "2", title: "Feira", start: at(17), end: at(19), allDay: true }, ...[1, 2, 3, 4].map((n) => ({ id: `e${n}`, title: `Turno ${n}`, start: at(24, 8 + n), end: at(24, 9 + n) })), { id: "3", title: "", start: at(5, 10), end: at(5, 11) }]} /></Example></div>
    </Grid>
  );
}

function Charts() {
  return (
    <Grid>
      <Example title="StatTile"><div className="stack"><StatTile label="Vendas" value="48 200 €" delta={12.5} trend={[3, 5, 4, 8]} /><StatTile label="Devoluções" value="12" delta={-3} invert /><StatTile label="Lojas" value="4" delta={0} /></div></Example>
      <Example title="BarChart"><BarChart data={months} index="mes" series={series} annotations={[{ y: 16000, label: "Objetivo" }]} highlight={{ at: "abr", label: "Páscoa" }} /></Example>
      <Example title="BarChart, stacked"><BarChart data={months} index="mes" series={series} stacked /></Example>
      <Example title="LineChart"><LineChart data={months} index="mes" series={series} annotations={[{ x: "fev", x2: "mar", label: "Obras" }]} /></Example>
      <Example title="AreaChart"><AreaChart data={months} index="mes" series={series} /></Example>
      <Example title="DonutChart"><DonutChart data={months} index="mes" series={[series[0]]} /></Example>
      <Example title="FunnelChart"><FunnelChart steps={[{ label: "Visitas", value: 18400 }, { label: "Carrinho", value: 6900 }, { label: "Compra", value: 2100 }]} /></Example>
      <Example title="ScatterChart"><ScatterChart xLabel="Preço" yLabel="Vendas" showTrend series={[{ name: "Bebidas", points: [{ x: 1, y: 40, size: 4 }, { x: 2.5, y: 30, size: 9 }, { x: 4, y: 12.5, size: 2 }] }, { name: "Bolos", points: [] }]} /></Example>
      <Example title="Heatmap"><Heatmap data={Array.from({ length: 60 }, (_, i) => ({ date: new Date(2026, 0, 1 + i), value: (i * 7) % 5 }))} /></Example>
      <Example title="Heatmap, grid"><Heatmap data={[[1, 2, 3], [4, 5, 6]]} /></Example>
      <Example title="HeatmapTable" scroll><HeatmapTable rowHeader="Mês" showAverage valueAs="percentOfSize" columns={["1.ª semana", "2.ª semana"]} rows={[{ label: "jan", size: 1240, values: [1240, 670] }, { label: "fev", size: 980, values: [980, 411] }]} /></Example>
      <Example title="Gauge, progress"><div className="row"><Gauge value={72.5} unit="%" size="sm" /><CircularProgress value={40} /><Spinner /><Sparkline data={[2, 6, 4]} /></div></Example>
      <Example title="Progress, Steps"><div className="stack"><Progress value={40} /><Steps total={4} current={2} /></div></Example>
    </Grid>
  );
}

function MediaAndMessages() {
  const [text, setText] = useState("");
  return (
    <Grid min={360}>
      <Example title="Chat"><Chat maxHeight={360} typing onSend={() => {}} onCopy={() => {}} onEdit={() => {}} onRetry={() => {}} messages={[{ id: "1", direction: "outgoing", content: "Que cafés temos?", time: at(12, 9, 5) }, { id: "2", direction: "incoming", author: "Ana Lopes", content: "Três: bica, galão e meia de leite.", time: at(12, 9, 6), citations: [{ title: "Ementa", url: "#" }] }]} /></Example>
      <Example title="Composer"><Composer value={text} onChange={setText} onSubmit={() => setText("")} onAttach={() => {}} onDictate={() => {}} placeholder="Escreva aqui" /></Example>
      <Example title="MailCompose"><MailCompose from="ana@exemplo.pt" variables={cafes} onAttach={() => {}} defaultSubject="Encomenda" /></Example>
      <Example title="Questionnaire"><Questionnaire onSubmit={() => {}} onCancel={() => {}} questions={[{ id: "1", prompt: "Abre ao domingo?", type: "boolean" }, { id: "2", prompt: "Qual é a loja?", options: ["Lisboa", "Porto"], allowOther: true }]} /></Example>
      <Example title="TaskList"><TaskList title="Abrir a loja" tasks={[]} /><TaskList title="Fechar a loja" defaultOpen tasks={[{ id: "1", label: "Contar a caixa", status: "done" }, { id: "2", label: "Limpar a máquina", status: "active" }]} /></Example>
      <Example title="Citations, Markdown, CodeBlock"><div className="stack"><Citations items={[{ title: "Ementa", url: "#" }, { title: "Horário", url: "#" }]} /><Markdown>{"- [x] Pedir leite\n- [ ] # Rever\n"}</Markdown><CodeBlock language="bash" code="npm install uizg" /></div></Example>
      <Example title="AttachmentList"><AttachmentList attachments={files} onRemove={() => {}} onRetry={() => {}} onReorder={() => {}} /></Example>
      <Example title="AudioPlayer, Waveform"><div className="stack"><AudioPlayer src="/media/sample-audio.mp3" speed download /><Waveform peaks={[0.2, 0.6, 0.9, 0.4]} /></div></Example>
      <Example title="VideoPlayer"><VideoPlayer src="/media/sample-video.mp4" /></Example>
      <Example title="Carousel"><Carousel autoplay>{["Bica", "Galão", "Meia de leite"].map(slide)}</Carousel></Example>
      <Example title="ImageViewer"><ImageViewer images={[{ src: "/images/valley.jpg", alt: "Balcão" }, { src: "/images/fjord.jpg", alt: "Montra" }]} /></Example>
      <Example title="CompareSlider"><CompareSlider before={slide("Antes")} after={slide("Depois")} /></Example>
      <Example title="Marquee"><Marquee><span>Aberto todos os dias</span></Marquee></Example>
    </Grid>
  );
}

function Navigation() {
  const [tabs, setTabs] = useState([{ value: "a", label: "Ementa", dirty: true }, { value: "b", label: "Horário" }]);
  return (
    <Grid min={360}>
      <Example title="Navbar"><Navbar brand="Café Central"><NavbarLink href="#" current>Início</NavbarLink></Navbar></Example>
      <Example title="Breadcrumbs"><Breadcrumbs maxItems={2} items={["Lojas", "Lisboa", "Chiado", "Ementa"].map((label) => ({ label, href: "#" }))} /></Example>
      <Example title="SideNav"><div style={{ height: 160, display: "flex" }}><SideNav collapsible resizable><List><ListItem icon="house" label="Início" /></List></SideNav></div></Example>
      <Example title="DocumentTabs, TitleBar"><div className="stack"><DocumentTabs aria-label="Documentos" items={tabs} onClose={(v) => setTabs(tabs.filter((x) => x.value !== v))} onAdd={() => {}} /><TitleBar title="Ementa" windowControls={{ onMinimize: () => {}, onMaximize: () => {}, onClose: () => {} }} /></div></Example>
      <Example title="ActionBar"><div style={{ width: 160 }}><ActionBar actions={["Guardar", "Duplicar", "Arquivar"].map((label) => ({ key: label, label }))} /></div></Example>
      <Example title="Panes"><div style={{ height: 80 }}><Panes><Pane id="a" label="Lojas">{slide("Lojas")}</Pane><Pane id="b" label="Ementa">{slide("Ementa")}</Pane></Panes></div></Example>
      <Example title="Banner"><Banner title="Nova ementa" onDismiss={() => {}} /></Example>
      <Example title="Token, CopyButton, AvatarGroup"><div className="row"><Token label="Bica" onRemove={() => {}} /><CopyButton value="CAFE10" /><AvatarGroup max={2}><Avatar name="Ana Lopes" presence="online" /><Avatar name="Rui Matos" presence="away" /><Avatar name="Inês Pires" /><Avatar name="João Reis" /></AvatarGroup></div></Example>
      <Example title="Calendar"><Calendar defaultValue={now} defaultMonth={now} /></Example>
      <Example title="Field"><Field label="Nome" hint="O nome que aparece na loja."><input className="input" /></Field></Example>
    </Grid>
  );
}

const sections: [string, () => ReactNode][] = [["Fields and dates", Fields], ["Overlays", Overlays], ["Data", Data], ["Charts", Charts], ["Conversation and media", MediaAndMessages], ["Navigation and actions", Navigation]];

/** Most components with Portuguese content, inside the pt-PT provider or without it. */
export function LocalizationDemo() {
  const [locale, setLocale] = useState("pt-PT");
  const demo = (
    <div style={{ display: "grid", gap: "var(--section-gap)" }} data-l10n-demo lang={locale}>
      {sections.map(([name, Body]) => (
        <section key={name} className="docs__section">
          <h2 className="docs__section-title" data-l10n-skip lang="en">{name}</h2>
          <Body />
        </section>
      ))}
      <Toaster />
    </div>
  );
  return (
    <div className="stack">
      <Segmented aria-label="Provider" value={locale} onChange={setLocale} items={[{ value: "pt-PT", label: "pt-PT provider" }, { value: "en", label: "No provider" }]} />
      {/* One element type either way, so switching keeps what you typed. */}
      <LocaleProvider {...(locale === "pt-PT" ? { locale, labels: ptPT } : {})}>{demo}</LocaleProvider>
    </div>
  );
}
