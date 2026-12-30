"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { useLabels } from "./Locale";

export type ImageViewerImage = {
  src: string;
  /** Describes the image; also names its thumbnail button. */
  alt: string;
  /** Smaller file for the thumbnail. Defaults to src. */
  thumbnail?: string;
  /** Shown under the image in the viewer. */
  caption?: ReactNode;
};

export type ImageViewerProps = {
  images: ImageViewerImage[];
  /** Thumbnail height. */
  size?: "sm" | "md" | "lg";
  /** Thumbnail shape. auto keeps each image's own proportions. */
  aspect?: "square" | "landscape" | "portrait" | "auto";
  className?: string;
  style?: CSSProperties;
};

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Transform and crop that make the full image sit exactly over the thumbnail, cropped like it (object-fit: cover). */
function thumbFrame(img: HTMLElement, thumb: HTMLElement | null | undefined): Keyframe | null {
  if (!thumb || reducedMotion()) return null;
  const f = img.getBoundingClientRect();
  const t = thumb.getBoundingClientRect();
  if (!f.width || !f.height || !t.width) return null;
  const s = Math.max(t.width / f.width, t.height / f.height);
  const x = (f.width - t.width / s) / 2;
  const y = (f.height - t.height / s) / 2;
  const r = parseFloat(getComputedStyle(thumb).borderTopLeftRadius) / s || 0;
  return {
    transform: `translate(${t.left + t.width / 2 - (f.left + f.width / 2)}px, ${t.top + t.height / 2 - (f.top + f.height / 2)}px) scale(${s})`,
    clipPath: `inset(${y}px ${x}px round ${r}px)`,
  };
}

/**
 * Image thumbnails that open a lightbox. The image grows from its thumbnail to full size and shrinks back on close
 * (a fade with reduced motion). Built on the native dialog like Modal: focus is trapped while open and returns to the
 * thumbnail of the image last shown.
 */
export function ImageViewer({ images, size = "md", aspect = "square", className, style }: ImageViewerProps) {
  const t = useLabels();
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  // Set while opening until the image has a size to animate from; then the next load or layout runs the enter animation.
  const entering = useRef(false);
  const closing = useRef(false);
  const swipe = useRef<number | null>(null);
  const open = index !== null;
  const current = open ? images[index] : undefined;
  const many = images.length > 1;

  const animate = (direction: "in" | "out") => {
    const d = dialog.current!;
    const cs = getComputedStyle(d);
    const options: KeyframeAnimationOptions = {
      duration: parseFloat(cs.getPropertyValue("--ease-out-duration")) * (reducedMotion() ? 0.5 : 1) || 300,
      easing: cs.getPropertyValue("--ease-out").trim() || "ease-out",
      fill: "both",
    };
    // Closing plays the same keyframes backwards but keeps the ease-out curve, so both ways start fast and settle.
    const order = (k: Keyframe[]) => (direction === "in" ? k : [...k].reverse());
    const fade = order([{ opacity: 0 }, { opacity: 1 }]);
    const img = image.current;
    const frame = img && thumbFrame(img, thumbs.current[index!]);
    const anims = [...d.querySelectorAll<HTMLElement>(".image-viewer__backdrop, .image-viewer__chrome")].map((el) => el.animate(fade, options));
    if (img) anims.push(img.animate(frame ? order([frame, { transform: "none", clipPath: "inset(0px 0px round 0px)" }]) : fade, options));
    return Promise.all(anims.map((a) => a.finished.catch(() => {})));
  };

  const enter = () => {
    const img = image.current;
    if (!entering.current || !img?.complete || !img.naturalWidth) return;
    entering.current = false;
    animate("in");
  };

  // Open the dialog when a thumbnail is picked; fade in the new image when moving between images.
  const shown = useRef<number | null>(null);
  useLayoutEffect(() => {
    const d = dialog.current;
    if (d && open && !d.open) {
      d.showModal();
      enter();
    } else if (open && shown.current !== null && shown.current !== index) {
      image.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
    }
    shown.current = index;
  });

  const finish = () => {
    const d = dialog.current;
    d?.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    if (d?.open) d.close();
    closing.current = false;
    thumbs.current[index ?? 0]?.focus();
    setIndex(null);
  };

  const close = () => {
    if (closing.current || !open) return;
    closing.current = true;
    entering.current = false;
    animate("out").then(finish);
  };

  const go = (step: number) => {
    if (!open || !many || closing.current) return;
    setIndex((index + step + images.length) % images.length);
  };

  return (
    <div className={cx("image-viewer", `image-viewer--${size}`, `image-viewer--${aspect}`, className)} style={style}>
      {images.map((img, i) => (
        <button
          key={i}
          ref={(el) => {
            thumbs.current[i] = el;
          }}
          type="button"
          className={cx("image-viewer__thumb", index === i && "image-viewer__thumb--open")}
          aria-haspopup="dialog"
          onClick={() => {
            entering.current = true;
            setIndex(i);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.thumbnail ?? img.src} alt={img.alt} draggable={false} />
        </button>
      ))}
      <dialog
        ref={dialog}
        className="image-viewer__dialog"
        aria-label={t.imageViewer}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        // A close that couldn't be stopped (the browser's own close request) still resets the state.
        onClose={() => open && !closing.current && finish()}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          else if (e.key === "ArrowRight") go(1);
          else if (e.key === "Escape") {
            e.preventDefault();
            close();
          } else return;
          e.preventDefault();
        }}
        onClick={(e) => {
          if (!(e.target as Element).closest("img, button, figcaption")) close();
        }}
      >
        {index !== null && current && (
          <>
            <div className="image-viewer__backdrop" />
            <figure
              className="image-viewer__stage"
              onPointerDown={(e) => {
                swipe.current = e.pointerType === "mouse" ? null : e.clientX;
              }}
              onPointerUp={(e) => {
                const dx = swipe.current === null ? 0 : e.clientX - swipe.current;
                swipe.current = null;
                if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
              }}
              onPointerCancel={() => {
                swipe.current = null;
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={index}
                ref={image}
                className="image-viewer__image"
                src={current.src}
                alt={current.alt}
                draggable={false}
                onLoad={enter}
              />
              {current.caption && <figcaption className="image-viewer__caption image-viewer__chrome">{current.caption}</figcaption>}
            </figure>
            <div className="image-viewer__chrome">
              <Button icon="x" aria-label={t.close} className="image-viewer__close" onClick={close} />
              {many && (
                <>
                  <span className="image-viewer__counter" aria-live="polite">
                    {index + 1} / {images.length}
                  </span>
                  <Button icon="chevronLeft" aria-label={t.previousImage} className="image-viewer__prev" onClick={() => go(-1)} />
                  <Button icon="chevronRight" aria-label={t.nextImage} className="image-viewer__next" onClick={() => go(1)} />
                </>
              )}
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
