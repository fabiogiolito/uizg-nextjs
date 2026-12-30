"use client";

import { Children, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";

export type MarqueeProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** Each child is one item in the row or column. */
  children: ReactNode;
  /** Speed in px per second. */
  speed?: number;
  /** "vertical" is a column that fills the height of its container, which needs a height of its own. */
  orientation?: "horizontal" | "vertical";
  /** Direction the items move: left or right in a row, up or down in a column. Default left, or up when vertical. */
  direction?: "left" | "right" | "up" | "down";
  /** Space between items, and between the last and the first. px, or any CSS length. Default --marquee-gap. */
  gap?: number | string;
  /** Stop the motion and any videos inside, e.g. from a page-level "pause motion" button. */
  paused?: boolean;
  /** Fade the items out at the start and end edges, over --marquee-fade. Default on for a row, off for a column. */
  fade?: boolean;
};

/**
 * A seamless, continuously moving row or column (e.g. logos, photos). Pauses on hover and focus, and stands still under
 * reduced motion. Autoplay videos are muted, and every video stops while it is off screen or the marquee is paused.
 */
export function Marquee({ children, speed = 50, orientation = "horizontal", direction, gap, paused = false, fade, className, style, "aria-label": label, ...rest }: MarqueeProps) {
  const t = useLabels();
  const items = Children.toArray(children);
  const viewport = useRef<HTMLDivElement>(null);
  const vertical = orientation === "vertical";
  const [{ copies, size }, setSize] = useState({ copies: 2, size: 0 });

  // Enough copies to cover the viewport plus one, so the loop never shows a gap.
  useEffect(() => {
    const el = viewport.current!;
    const group = el.querySelector<HTMLElement>(".marquee__group")!;
    let set = 0;
    const ro = new ResizeObserver((entries) => {
      // The exact size: offsetWidth rounds, which shows as a small jump each time the loop starts again.
      const box = entries.find((e) => e.target === group)?.borderBoxSize[0];
      if (box) set = vertical ? box.blockSize : box.inlineSize;
      if (set) setSize({ size: set, copies: Math.max(2, Math.ceil((vertical ? el.clientHeight : el.clientWidth) / set) + 1) });
    });
    ro.observe(el);
    ro.observe(group, { box: "border-box" });
    return () => ro.disconnect();
  }, [vertical]);

  // Videos play only while on screen and not paused. `held` are the ones to resume; one the reader stopped stays stopped.
  const seen = useRef(new WeakSet<HTMLVideoElement>());
  const held = useRef(new WeakSet<HTMLVideoElement>());
  useEffect(() => {
    const videos = viewport.current!.querySelectorAll("video");
    if (!videos.length) return;
    const io = new IntersectionObserver((entries) => {
      const still = paused || matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (const { target, isIntersecting } of entries) {
        const v = target as HTMLVideoElement;
        if (!seen.current.has(v)) {
          seen.current.add(v);
          // Server-rendered HTML loses React's muted, and browsers refuse to autoplay with sound.
          if (v.autoplay) { v.muted = true; held.current.add(v); }
        }
        if (isIntersecting && !still) {
          if (held.current.delete(v)) v.play().catch(() => {});
        } else {
          if (!v.paused) held.current.add(v);
          v.pause();
        }
      }
    });
    videos.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, [children, copies, paused]);

  // Focusing an item can scroll the clipped viewport to it; undo that when the loop moves on, or its end would show.
  const resetScroll = () => {
    const el = viewport.current!;
    if (el.firstElementChild!.getAnimations().length) el.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };

  return (
    <section role="marquee" aria-label={label ?? t.marquee} className={cx("marquee", vertical && "marquee--vertical", (direction === "right" || direction === "down") && "marquee--reverse", paused && "marquee--paused", className)} style={gap === undefined ? style : { "--marquee-gap": typeof gap === "number" ? `${gap}px` : gap, ...style } as CSSProperties} {...rest}>
      <div ref={viewport} className={cx("marquee__viewport", (fade ?? !vertical) && "marquee__viewport--fade")} onBlur={resetScroll}>
        <div className="marquee__track" style={{ "--marquee-shift": `${size}px`, "--marquee-duration": `${size / speed}s` } as CSSProperties}>
          {Array.from({ length: copies }, (_, c) => (
            <div key={c} className="marquee__group" aria-hidden={c > 0 || undefined} inert={c > 0}>
              {items.map((child, i) => <div key={i} className="marquee__item">{child}</div>)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
