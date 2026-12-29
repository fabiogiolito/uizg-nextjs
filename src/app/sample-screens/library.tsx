"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  AppShell, AttachmentList, Avatar, Badge, Button, Card, Carousel, CompareSlider, DataList, DropZone, EmojiPicker, ImageCropper, Input, List, ListItem, ListSection, Popover, Rating, Segmented, SideNav, Slider, Spinner, TabPanel, Tabs, Text,
  TextPair, Textarea, TokenInput, cropImage, toast, type AttachmentData, type CropArea,
} from "@/components";
import { toAttachments } from "@/docs/demos";
import { people } from "./data";
import css from "./sample-screens.module.css";

const photos = [
  { src: "/images/fjord.jpg", alt: "A fjord seen from a granite cliff", caption: "The fjord, just before noon", place: "Pulpit Rock" },
  { src: "/images/valley.jpg", alt: "Granite cliffs over a pine forest", caption: "First light in the valley", place: "Tunnel View" },
  { src: "/images/strawberries.jpg", alt: "Rows of ripe strawberries", caption: "Picked that morning", place: "The market" },
  { src: "/images/pug.jpg", alt: "A pug looking at the camera", caption: "Our guide for the day", place: "The cabin" },
];
const aspects = { "3:2": 1.5, "1:1": 1, "16:9": 16 / 9 };

// Edits per photo, -100 to 100 around the original, drawn as CSS filters on the "After" side.
type Look = { exposure: number; contrast: number; saturation: number; warmth: number };
const original: Look = { exposure: 0, contrast: 0, saturation: 0, warmth: 0 };
const adjustments: { key: keyof Look; label: string }[] = [{ key: "exposure", label: "Exposure" }, { key: "contrast", label: "Contrast" }, { key: "saturation", label: "Saturation" }, { key: "warmth", label: "Warmth" }];
const filterOf = (l: Look) =>
  `brightness(${1 + l.exposure / 200}) contrast(${1 + l.contrast / 200}) saturate(${1 + l.saturation / 100}) sepia(${Math.max(0, l.warmth) / 250}) hue-rotate(${Math.min(0, l.warmth) / 5}deg)`;

export function Library() {
  const [album, setAlbum] = useState("Fjord trip");
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState("adjust");
  const [looks, setLooks] = useState<Record<string, Look>>({ "/images/fjord.jpg": { exposure: 12, contrast: 18, saturation: 24, warmth: 20 } });
  const [aspect, setAspect] = useState<keyof typeof aspects>("3:2");
  const [area, setArea] = useState<CropArea | null>(null);
  const [saving, setSaving] = useState(false);
  const [mood, setMood] = useState("🏔️");
  const [uploads, setUploads] = useState<AttachmentData[]>([{ id: "u1", type: "image", name: "valley.jpg", url: "/images/valley.jpg", uploading: 64 }, { id: "u2", type: "file", name: "trail-notes.pdf", size: "1.4 MB" }, { id: "u3", type: "file", name: "waves.wav", size: "38 MB", error: "Upload failed" }]);
  const photo = photos[slide] ?? photos[0];
  const look = looks[photo.src] ?? original;
  const edited = adjustments.some((a) => look[a.key] !== 0);
  const setLook = (key: keyof Look, v: number) => setLooks((all) => ({ ...all, [photo.src]: { ...look, [key]: v } }));

  // A pretend upload, so a retry has something to show.
  const uploading = uploads.some((u) => u.id === "u3" && typeof u.uploading === "number");
  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => setUploads((all) => all.map((u) => (u.id === "u3" ? { ...u, uploading: Number(u.uploading) >= 90 ? undefined : Number(u.uploading) + 10 } : u))), 200);
    return () => clearInterval(timer);
  }, [uploading]);

  const save = async () => {
    if (!area) return;
    setSaving(true);
    const blob = await cropImage(photo.src, area, { type: "image/jpeg" }).catch(() => null);
    setSaving(false);
    toast(blob ? { title: "Crop saved", description: `${area.width} × ${area.height} px`, color: "success" } : { title: "This photo could not be cropped", color: "danger" });
  };
  const nav = (icon: "images" | "heart" | "history" | "trash", label: string, count: number) => <ListItem icon={icon} label={label} trailing={<Badge>{count}</Badge>} selected={album === label} onClick={() => setAlbum(label)} />;

  return (
    <AppShell
      landmarks={false}
      nav={
        <SideNav
          aria-label="Fieldnotes"
          defaultWidth={212}
          header={<Text as="p" size="lg" weight="bold">Fieldnotes</Text>}
          callout={
            <DropZone onFiles={(files) => setUploads((all) => [...toAttachments(files), ...all])} title="Drop to add">
              {({ open }) => <Card size="sm" title="Uploads" titleSize="md" trailing={<Button size="xs" icon="plus" aria-label="Add files" onClick={open} />}><AttachmentList size="sm" attachments={uploads} onRemove={(id) => setUploads((all) => all.filter((u) => u.id !== id))} onRetry={(id) => setUploads((all) => all.map((u) => (u.id === id ? { ...u, error: undefined, uploading: 10 } : u)))} /></Card>}
            </DropZone>
          }
          footer={<Button variant="ghost" block leading={<Avatar name={people[3]} size="sm" />}>Katherine</Button>}
        >
          <List>
            <ListSection>{nav("images", "Photos", 214)}{nav("heart", "Favourites", 18)}{nav("history", "Recently edited", 9)}{nav("trash", "Deleted", 3)}</ListSection>
            <ListSection title="Albums">{[["Fjord trip", "fjord"], ["Valley, spring", "valley"], ["Market days", "strawberries"], ["Biscuit", "pug"]].map(([name, src]) => <ListItem key={name} leading={<Avatar name={name} src={`/images/${src}.jpg`} shape="rounded" size="xs" />} label={name} selected={album === name} onClick={() => setAlbum(name)} />)}</ListSection>
          </List>
        </SideNav>
      }
      header={
        <>
          <Popover variant="ghost" size="sm" triggerLabel="Album emoji" label={mood} panelLabel="Pick an emoji" content={(close) => <EmojiPicker autoFocus onSelect={(e) => { setMood(e); close(); }} />} />
          <TextPair title={album} description="4 photos" className="grow" />
          <Input size="sm" icon="search" placeholder="Search by place" aria-label="Search by place" containerStyle={{ maxWidth: 220 }} />
          <Button size="sm" variant="fill" color="primary" icon="share" onClick={() => toast("Album link copied")}>Share album</Button>
        </>
      }
    >
      <div className={css.grid} style={{ gridTemplateColumns: "minmax(0, 1fr) 320px", alignItems: "start" }}>
        <div className="stack">
          <CompareSlider
            key={photo.src}
            aria-label="Original and edited"
            beforeLabel="Original"
            afterLabel={edited ? "Edited" : "Original"}
            // eslint-disable-next-line @next/next/no-img-element
            before={<img src={photo.src} alt="" className={css.photo} style={{ aspectRatio: "3 / 2" }} />}
            // eslint-disable-next-line @next/next/no-img-element
            after={<img src={photo.src} alt={photo.alt} className={css.photo} style={{ aspectRatio: "3 / 2", filter: filterOf(look) }} />}
          />
          <div className="row">
            <TextPair size="lg" title={photo.caption} description={photo.place} className="grow" />
            <Rating key={photo.src} defaultValue={4} aria-label="Your rating" />
          </div>
          <Carousel perView={4} index={slide} onIndexChange={setSlide} aria-label="Photos in this album">
            {photos.map((p, i) => (
              <button key={p.src} type="button" aria-label={`Edit: ${p.caption}`} aria-pressed={i === slide} onClick={() => setSlide(i)} className={css.thumb}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" className={css.photo} style={{ filter: filterOf(looks[p.src] ?? original) }} />
              </button>
            ))}
          </Carousel>
        </div>
        <Card>
          <div className="stack">
            <Tabs id="fieldnotes" block aria-label="Photo tools" value={tab} onChange={setTab} items={[{ value: "adjust", label: "Adjust", icon: "slidersHorizontal" }, { value: "crop", label: "Crop", icon: "crop" }, { value: "info", label: "Info", icon: "info" }]} />
            <TabPanel tabsId="fieldnotes" value={tab}>
              {tab === "adjust" && (
                <div className="stack">
                  {adjustments.map((a) => (
                    <div key={a.key} className="stack stack--tight">
                      <div className="row"><Text size="sm" className="grow">{a.label}</Text><Text size="sm" tone="muted" numeric>{look[a.key] > 0 ? `+${look[a.key]}` : look[a.key]}</Text></div>
                      <Slider size="sm" aria-label={a.label} min={-100} max={100} detents={[0]} value={look[a.key]} onChange={(v: number) => setLook(a.key, v)} />
                    </div>
                  ))}
                  <div className="row">
                    <Button className="grow" disabled={!edited} onClick={() => setLooks((all) => ({ ...all, [photo.src]: original }))}>Reset</Button>
                    <Button className="grow" variant="fill" color="primary" disabled={!edited} onClick={() => toast({ title: "Edits saved", description: photo.caption, color: "success" })}>Save</Button>
                  </div>
                </div>
              )}
              {tab === "crop" && (
                <div className="stack">
                  <ImageCropper src={photo.src} aspect={aspects[aspect]} rotatable onChange={setArea} style={{ "--image-cropper-height": "240px" } as CSSProperties} />
                  <Segmented size="sm" block aria-label="Shape" value={aspect} onChange={(v) => setAspect(v as keyof typeof aspects)} items={Object.keys(aspects).map((a) => ({ value: a, label: a }))} />
                  <Button variant="fill" color="primary" disabled={!area || saving} onClick={save} leading={saving ? <Spinner size="sm" /> : undefined}>Save crop</Button>
                </div>
              )}
              {tab === "info" && (
                <div className="stack">
                  <DataList size="sm" items={[{ label: "Place", icon: "mapPin", value: photo.place }, { label: "Camera", icon: "camera", value: "35 mm, f/8" }, { label: "Size", icon: "image", value: "6000 × 4000" }]} />
                  <TokenInput size="sm" aria-label="Tags" allowCreate options={["Coast", "Summer", "Hike", "Family"].map((t) => ({ value: t, label: t }))} defaultValue={[{ value: "Hike", label: "Hike" }, { value: "Coast", label: "Coast" }]} />
                  <Textarea aria-label="Note" minHeight={72} placeholder="Add a note…" />
                </div>
              )}
            </TabPanel>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
