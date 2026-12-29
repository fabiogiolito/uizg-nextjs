"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  AppShell, AttachmentList, AudioPlayer, Avatar, Badge, Button, Card, Carousel, CompareSlider, DataList, DropZone, EmojiPicker, Icon, ImageCropper, ImageViewer, Input, List, ListItem, ListSection, Popover, Rating, Segmented, SideNav, Spinner, TabPanel, Tabs, Text,
  TextPair, Textarea, Tilt, TokenInput, VideoPlayer, cropImage, toast, type AttachmentData, type CropArea,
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

export function Library() {
  const [album, setAlbum] = useState("Fjord trip");
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState("compare");
  const [aspect, setAspect] = useState<keyof typeof aspects>("3:2");
  const [area, setArea] = useState<CropArea | null>(null);
  const [saving, setSaving] = useState(false);
  const [mood, setMood] = useState("🏔️");
  const [uploads, setUploads] = useState<AttachmentData[]>([{ id: "u1", type: "image", name: "valley.jpg", url: "/images/valley.jpg", uploading: 64 }, { id: "u2", type: "file", name: "trail-notes.pdf", size: "1.4 MB" }, { id: "u3", type: "file", name: "waves.wav", size: "38 MB", error: "Upload failed" }]);
  const photo = photos[slide] ?? photos[0];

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
  const nav = (icon: "images" | "video" | "audioLines" | "heart", label: string, count: number) => <ListItem icon={icon} label={label} trailing={<Badge>{count}</Badge>} selected={album === label} onClick={() => setAlbum(label)} />;

  return (
    <AppShell
      landmarks={false}
      nav={
        <SideNav
          aria-label="Fieldnotes"
          defaultWidth={212}
          header={<Text as="p" size="title">Fieldnotes</Text>}
          callout={
            <DropZone onFiles={(files) => setUploads((all) => [...toAttachments(files), ...all])} title="Drop to add">
              {({ open }) => <Card size="sm" title="Uploads" titleSize="md" trailing={<Button size="xs" icon="plus" aria-label="Add files" onClick={open} />}><AttachmentList size="sm" attachments={uploads} onRemove={(id) => setUploads((all) => all.filter((u) => u.id !== id))} onRetry={(id) => setUploads((all) => all.map((u) => (u.id === id ? { ...u, error: undefined, uploading: 10 } : u)))} /></Card>}
            </DropZone>
          }
          footer={<Button variant="ghost" block leading={<Avatar name={people[3]} size="sm" />}>Katherine</Button>}
        >
          <List>
            <ListSection>{nav("images", "Photos", 214)}{nav("video", "Videos", 12)}{nav("audioLines", "Sounds", 31)}{nav("heart", "Favourites", 18)}</ListSection>
            <ListSection title="Albums">{[["Fjord trip", "fjord"], ["Valley, spring", "valley"], ["Market days", "strawberries"], ["Biscuit", "pug"]].map(([name, src]) => <ListItem key={name} leading={<Avatar name={name} src={`/images/${src}.jpg`} shape="rounded" size="xs" />} label={name} selected={album === name} onClick={() => setAlbum(name)} />)}</ListSection>
          </List>
        </SideNav>
      }
      header={
        <>
          <Popover variant="ghost" size="sm" triggerLabel="Album emoji" label={mood} panelLabel="Pick an emoji" content={(close) => <EmojiPicker autoFocus onSelect={(e) => { setMood(e); close(); }} />} />
          <TextPair title={album} description="4 photos, 1 film, 1 recording" className="grow" />
          <Input size="sm" icon="search" placeholder="Search by place" aria-label="Search by place" containerStyle={{ maxWidth: 220 }} />
          <Button size="sm" variant="fill" color="primary" icon="share" onClick={() => toast("Album link copied")}>Share album</Button>
        </>
      }
    >
      <div className={css.grid} style={{ gridTemplateColumns: "minmax(0, 1fr) 340px", alignItems: "start" }}>
        <div className="stack">
          <div style={{ "--video-player-aspect-ratio": "3 / 2" } as CSSProperties}><VideoPlayer src="/media/sample-video.mp4" poster="/images/fjord.jpg" tracks={[{ src: "/media/sample-video.vtt", label: "English", srcLang: "en" }]} label="Fjord trip, the film" /></div>
          <div className="row">
            <TextPair size="lg" title="Fjord trip, the film" description="Shot over two days by Katherine and Alan" className="grow" />
            <Rating defaultValue={4.5} half aria-label="Your rating" />
          </div>
          <Card size="sm"><div className="row" style={{ flexWrap: "nowrap" }}><Icon name="audioLines" /><Text style={{ whiteSpace: "nowrap" }}>Waves below</Text><div className="grow"><AudioPlayer src="/media/sample-audio.mp3" label="Waves below the cliff" speed download /></div></div></Card>
          <Carousel perView={3} index={slide} onIndexChange={setSlide} aria-label="Photos">
            {photos.map((p, i) => (
              <button key={p.src} type="button" aria-label={`Edit: ${p.caption}`} aria-pressed={i === slide} onClick={() => setSlide(i)} className={css.thumb}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" className={css.photo} />
              </button>
            ))}
          </Carousel>
        </div>
        <Card>
          <div className="stack">
            <Tabs id="fieldnotes" block aria-label="Photo tools" value={tab} onChange={setTab} items={[{ value: "crop", label: "Crop", icon: "crop" }, { value: "compare", label: "Compare", icon: "columns2" }, { value: "details", label: "Details", icon: "info" }]} />
            <TabPanel tabsId="fieldnotes" value={tab}>
              {tab === "crop" && (
                <div className="stack">
                  <ImageCropper src={photo.src} aspect={aspects[aspect]} rotatable onChange={setArea} style={{ "--image-cropper-height": "260px" } as CSSProperties} />
                  <Segmented size="sm" block aria-label="Shape" value={aspect} onChange={(v) => setAspect(v as keyof typeof aspects)} items={Object.keys(aspects).map((a) => ({ value: a, label: a }))} />
                  <Button variant="fill" color="primary" disabled={!area || saving} onClick={save} leading={saving ? <Spinner size="sm" /> : undefined}>Save crop</Button>
                </div>
              )}
              {tab === "compare" && (
                <CompareSlider
                  aria-label="Before and after"
                  beforeLabel="Before"
                  afterLabel="After"
                  // eslint-disable-next-line @next/next/no-img-element
                  before={<img src={photo.src} alt="" style={{ filter: "grayscale(1) contrast(0.9)" }} />}
                  // eslint-disable-next-line @next/next/no-img-element
                  after={<img src={photo.src} alt={photo.alt} style={{ aspectRatio: "3 / 4" }} />}
                />
              )}
              {tab === "details" && (
                <div className="stack">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <Tilt><img src={photo.src} alt={photo.alt} className={css.photo} style={{ borderRadius: "var(--radius-lg)" }} /></Tilt>
                  <TextPair title={photo.caption} description={photo.alt} />
                </div>
              )}
            </TabPanel>
            <DataList size="sm" items={[{ label: "Place", icon: "mapPin", value: photo.place }, { label: "Camera", icon: "camera", value: "35 mm, f/8" }]} />
            <TokenInput size="sm" aria-label="Tags" allowCreate options={["Coast", "Summer", "Hike", "Family"].map((t) => ({ value: t, label: t }))} defaultValue={[{ value: "Hike", label: "Hike" }, { value: "Coast", label: "Coast" }]} />
            <Textarea aria-label="Note" minHeight={48} placeholder="Add a note…" />
            <ImageViewer images={photos} size="sm" />
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
