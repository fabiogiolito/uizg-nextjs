"use client";

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Slider } from "./Slider";
import { Text } from "./Text";
import { clamp, clampCenter, cropArea, fitFrame, resizeFrame, turnPoint, turnSize, type CropArea, type CropFrame, type CropPoint, type CropRotation, type CropSize } from "./crop";

export type ImageCropperProps = {
  /** Image URL, or an object URL for a picked file. A new one starts over. */
  src: string;
  /** Width divided by height, e.g. 16 / 9, or "free" for a frame with handles to resize it. */
  aspect?: number | "free";
  /** round: a circle, for avatars; always 1:1. The result is still a square image. */
  shape?: "rect" | "round";
  /** 1 is the smallest size that fills the frame (with "free", the whole image). */
  zoom?: number;
  defaultZoom?: number;
  onZoomChange?: (zoom: number) => void;
  /** Center of the crop in the source image, 0 to 1 each way. */
  position?: CropPoint;
  defaultPosition?: CropPoint;
  onPositionChange?: (position: CropPoint) => void;
  /** At least 1, so the frame is always filled. */
  minZoom?: number;
  maxZoom?: number;
  /** The crop in source-image pixels, once the image has loaded and whenever it changes. Pass it to cropImage. */
  onChange?: (area: CropArea) => void;
  /** Show a button that turns the image a quarter clockwise. */
  rotatable?: boolean;
  /** Hide the zoom slider. Wheel, pinch and keys still zoom. */
  hideZoom?: boolean;
  /** Names the crop area. */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
};

const HANDLES = ["n", "e", "s", "w", "nw", "ne", "se", "sw"];
const CENTER = { x: 0.5, y: 0.5 };
/** On screen, in pixels: the smallest free frame, and how far an arrow key moves. */
const MIN_FRAME = 40;
const KEY_STEP = 10;
const percent = (zoom: number) => `${Math.round(zoom * 100)}%`;

/**
 * Crops an image: the frame stays put while the image pans and zooms under it, and always fills it.
 * Drag, wheel or pinch, or focus it and use the arrow keys, + and −.
 */
export function ImageCropper(props: ImageCropperProps) {
  return <Cropper key={props.src} {...props} />;
}

function Cropper({ src, aspect = 1, shape = "rect", zoom: zoomProp, defaultZoom = 1, onZoomChange, position: positionProp, defaultPosition = CENTER, onPositionChange, minZoom = 1, maxZoom = 3, onChange, rotatable, hideZoom, "aria-label": label = "Crop image", className, style }: ImageCropperProps) {
  const id = useId();
  const stage = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState<CropSize | "failed" | null>(null);
  /** Room for the frame: the stage without its padding. */
  const [room, setRoom] = useState<CropSize>({ width: 0, height: 0 });
  const [ownZoom, setOwnZoom] = useState(defaultZoom);
  const [ownPosition, setOwnPosition] = useState(defaultPosition);
  const [rotation, setRotation] = useState<CropRotation>(0);
  const [freeFrame, setFreeFrame] = useState<CropFrame | null>(null);
  const [dragging, setDragging] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const min = Math.max(1, minZoom);
  const max = Math.max(min, maxZoom);
  const zoom = clamp(zoomProp ?? ownZoom, min, max);
  const free = aspect === "free" && shape !== "round";
  const size = source && source !== "failed" ? source : null;
  const shown = turnSize(size ?? { width: 1, height: 1 }, rotation);
  const full = { x: 0, y: 0, ...shown };
  const frame = free ? (freeFrame ?? full) : fitFrame(shown, shape === "round" || aspect === "free" ? 1 : aspect);
  // Screen pixels per image pixel at zoom 1. A free frame can grow to the whole image, so that is what has to fit.
  const fit = free ? full : frame;
  const scale = Math.min(room.width / fit.width, room.height / fit.height);
  const center = clampCenter(turnPoint(positionProp ?? ownPosition, rotation), frame, shown, zoom);

  const area = size && cropArea(size, frame, turnPoint(center, -rotation), zoom, rotation);
  const areaKey = area && JSON.stringify(area);
  const report = useEffectEvent(() => { if (area) onChange?.(area); });
  useEffect(() => report(), [areaKey]);

  // Several wheel or key events can arrive before the next render, so they build on this instead of the props above.
  const live = useRef({ zoom, center });
  useLayoutEffect(() => { live.current = { zoom, center }; });

  const commit = (nextZoom: number, nextCenter: CropPoint, nextFrame: CropFrame = frame) => {
    const z = clamp(nextZoom, min, max);
    const c = clampCenter(nextCenter, nextFrame, shown, z);
    const from = live.current;
    live.current = { zoom: z, center: c };
    if (z !== from.zoom) {
      setOwnZoom(z);
      onZoomChange?.(z);
    }
    if (c.x !== from.center.x || c.y !== from.center.y) {
      const position = turnPoint(c, -rotation);
      setOwnPosition(position);
      onPositionChange?.(position);
    }
  };

  /** A point on screen in frame units, from the frame's center. */
  const toFrame = (clientX: number, clientY: number): CropPoint => {
    const r = stage.current!.getBoundingClientRect();
    return { x: (clientX - r.left - r.width / 2) / scale - frame.x, y: (clientY - r.top - r.height / 2) / scale - frame.y };
  };
  /** Zooms from a starting view so that what was under `a` ends up under `b`: a pan, a pinch, or a zoom around the pointer. */
  const move = (from: { zoom: number; center: CropPoint }, a: CropPoint, b: CropPoint, nextZoom: number) => {
    const z = clamp(nextZoom, min, max);
    commit(z, {
      x: from.center.x + (a.x / from.zoom - b.x / z) / shown.width,
      y: from.center.y + (a.y / from.zoom - b.y / z) / shown.height,
    });
  };

  // The slider announces its own value; wheel and key zooms are read out once they settle.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const announceZoom = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAnnouncement(`Zoom ${percent(live.current.zoom)}`), 400);
  };

  const onWheel = useEffectEvent((e: WheelEvent) => {
    e.preventDefault();
    if (!size) return;
    // deltaMode 1 counts lines. A trackpad pinch arrives as a wheel with ctrlKey and much smaller steps.
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    const amount = e.ctrlKey ? clamp(delta, -30, 30) * 0.01 : delta * 0.002;
    const at = toFrame(e.clientX, e.clientY);
    move(live.current, at, at, live.current.zoom * Math.exp(-amount));
    announceZoom();
  });
  useEffect(() => {
    const el = stage.current!;
    // React's own wheel listener is passive, so it could not stop the page from scrolling.
    const wheel = (e: WheelEvent) => onWheel(e);
    el.addEventListener("wheel", wheel, { passive: false });
    const observer = new ResizeObserver(([entry]) => setRoom({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(el);
    return () => {
      el.removeEventListener("wheel", wheel);
      observer.disconnect();
    };
  }, []);

  // One pointer pans, two pinch. The gesture restarts from the current view whenever a finger lands or lifts.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ zoom, center, at: CENTER, spread: 0 });
  const readPointers = () => {
    const [a, b = a] = [...pointers.current.values()];
    return { at: toFrame((a.x + b.x) / 2, (a.y + b.y) / 2), spread: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  const startGesture = () => {
    if (pointers.current.size) gesture.current = { ...live.current, ...readPointers() };
    setDragging(pointers.current.size > 0);
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !size || pointers.current.size === 2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    startGesture();
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const from = gesture.current;
    const { at, spread } = readPointers();
    move(from, from.at, at, from.spread && spread ? (from.zoom * spread) / from.spread : from.zoom);
  };
  const onPointerEnd = (e: PointerEvent) => {
    if (pointers.current.delete(e.pointerId)) startGesture();
  };

  const resize = (from: { frame: CropFrame; center: CropPoint }, edges: string, dx: number, dy: number) => {
    const next = resizeFrame(from.frame, from.center, shown, zoom, edges, dx / scale, dy / scale, MIN_FRAME / scale);
    setFreeFrame(next.frame);
    commit(zoom, next.center, next.frame);
  };
  const handle = useRef<{ id: number; x: number; y: number; frame: CropFrame; center: CropPoint } | null>(null);
  const endHandle = () => {
    handle.current = null;
    setDragging(false);
  };

  const rotate = () => {
    setRotation(((rotation + 90) % 360) as CropRotation);
    if (freeFrame) setFreeFrame({ x: -freeFrame.y, y: freeFrame.x, width: freeFrame.height, height: freeFrame.width });
    setAnnouncement(`Rotated to ${(rotation + 90) % 360}°`);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!size || e.ctrlKey || e.metaKey || e.altKey) return;
    const { zoom: z, center: c } = live.current;
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (arrow) {
      const [dx, dy] = arrow.map((d) => d * KEY_STEP);
      if (free && e.shiftKey) resize({ frame, center: c }, dx ? "e" : "s", dx, dy);
      else move(live.current, { x: 0, y: 0 }, { x: dx / scale, y: dy / scale }, z);
    } else if (e.key === "+" || e.key === "=") {
      commit(z * 1.1, c);
      announceZoom();
    } else if (e.key === "-" || e.key === "_") {
      commit(z / 1.1, c);
      announceZoom();
    } else return;
    e.preventDefault();
  };

  const readSize = (img: HTMLImageElement) => setSource(img.naturalWidth ? { width: img.naturalWidth, height: img.naturalHeight } : "failed");
  // The image can finish loading before React attaches onLoad.
  const image = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    if (image.current?.complete) readSize(image.current);
  }, []);

  const showZoom = !hideZoom && max > min;
  return (
    <div className={cx("image-cropper", className)} style={style}>
      <div
        ref={stage}
        className={cx("image-cropper__stage", dragging && "image-cropper__stage--dragging")}
        // Arrow keys have to reach the cropper instead of moving a screen reader's cursor.
        role="application"
        tabIndex={0}
        aria-label={label}
        aria-describedby={`${id}-help`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={image}
          src={src}
          alt=""
          draggable={false}
          className="image-cropper__image"
          onLoad={(e) => readSize(e.currentTarget)}
          onError={() => setSource("failed")}
          style={
            size && scale > 0
              ? {
                  width: size.width * scale,
                  height: size.height * scale,
                  transform: `translate(-50%, -50%) translate(${(frame.x - (center.x - 0.5) * shown.width * zoom) * scale}px, ${(frame.y - (center.y - 0.5) * shown.height * zoom) * scale}px) rotate(${rotation}deg) scale(${zoom})`,
                }
              : { visibility: "hidden" }
          }
        />
        {size && scale > 0 && (
          <div
            className={cx("image-cropper__frame", shape === "round" && "image-cropper__frame--round")}
            style={{ width: frame.width * scale, height: frame.height * scale, transform: `translate(-50%, -50%) translate(${frame.x * scale}px, ${frame.y * scale}px)` }}
          >
            <div className="image-cropper__grid" />
            {free &&
              HANDLES.map((edges) => (
                <div
                  key={edges}
                  className={`image-cropper__handle image-cropper__handle--${edges}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    if (e.button !== 0 || handle.current || pointers.current.size) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    handle.current = { id: e.pointerId, x: e.clientX, y: e.clientY, frame, center };
                    setDragging(true);
                  }}
                  onPointerMove={(e) => {
                    const from = handle.current;
                    if (from?.id === e.pointerId) resize(from, edges, e.clientX - from.x, e.clientY - from.y);
                  }}
                  onPointerUp={endHandle}
                  onPointerCancel={endHandle}
                />
              ))}
          </div>
        )}
        {source === "failed" && <Text size="sm" role="alert" className="image-cropper__error">This image can’t be shown. Try a JPEG, PNG or WebP.</Text>}
      </div>
      {(showZoom || rotatable) && (
        <div className="image-cropper__controls">
          {showZoom && (
            <>
              <Icon name="zoomOut" />
              <Slider aria-label="Zoom" min={min} max={max} step={0.01} value={Number(zoom.toFixed(2))} onChange={(z) => commit(z, center)} formatValue={percent} />
              <Icon name="zoomIn" />
            </>
          )}
          {rotatable && <Button size="sm" variant="ghost" icon="rotateCwSquare" aria-label="Rotate 90°" title="Rotate 90°" disabled={!size} onClick={rotate} className="image-cropper__rotate" />}
        </div>
      )}
      <span id={`${id}-help`} hidden>
        Arrow keys move the image, plus and minus zoom.{free && " Shift with the arrow keys resizes the frame."}
      </span>
      <div className="visually-hidden" aria-live="polite">{announcement}</div>
    </div>
  );
}
