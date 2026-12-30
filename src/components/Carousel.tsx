"use client";

import { Children, useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Button } from "./Button";
import { cx } from "./cx";

export type CarouselProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** Each child is one slide. */
  children: ReactNode;
  /** Slides visible at once. Ignored when minItemWidth is set. */
  perView?: number;
  /** Fit as many slides as possible at least this wide (px), so the count adapts to the width. */
  minItemWidth?: number;
  /** Next on the last slide goes back to the first, and previous on the first goes to the last. */
  loop?: boolean;
  /** Advance on its own every `interval` ms. Pauses on hover and focus, and never runs under reduced motion. */
  autoplay?: boolean;
  interval?: number;
  /** Hold autoplay, like its stop button does, e.g. from a page-level "pause motion" button. */
  paused?: boolean;
  /** Controlled index of the first visible slide, from 0. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Hide the dots that show and pick the current slide. */
  hideDots?: boolean;
  /** "sides" puts previous and next on either side of the slides, vertically centred, and centres the dots below. */
  buttonsPosition?: "end" | "sides";
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => { const m = matchMedia(REDUCED); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
const useReducedMotion = () => useSyncExternalStore(subscribeReduced, () => matchMedia(REDUCED).matches, () => false);

/** Scrolls a row of any items: native scroll with snap, buttons, dots, mouse drag, arrows, loop and autoplay. */
export function Carousel({ children, perView = 1, minItemWidth, loop, autoplay, interval = 5000, paused = false, index, defaultIndex = 0, onIndexChange, hideDots, buttonsPosition = "end", className, style, "aria-label": label = "Carousel", ...rest }: CarouselProps) {
  const items = Children.toArray(children);
  const count = items.length;
  const track = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(perView);
  const n = Math.max(1, Math.min(minItemWidth ? fit : perView, count));
  const max = Math.max(0, count - n);
  const [current, setCurrent] = useState(index ?? defaultIndex);
  const currentRef = useRef(current);
  const settleTimer = useRef(0);
  const drag = useRef<{ x: number; left: number; lastX: number; lastT: number; v: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const autoplaying = !!autoplay && !reduced && max > 0;
  const running = autoplaying && playing && !paused && !hovered && !focused;
  const dots = useRef<HTMLDivElement>(null);

  // Distance between slide starts, and +1 / -1 for the scroll direction (scrollLeft is negative in RTL).
  const metrics = useCallback(() => {
    const el = track.current!;
    const [a, b] = el.children as unknown as HTMLElement[];
    const step = a && b ? Math.abs(b.getBoundingClientRect().left - a.getBoundingClientRect().left) : el.clientWidth;
    return { el, step: step || 1, sign: getComputedStyle(el).direction === "rtl" ? -1 : 1 };
  }, []);

  const scrollToIndex = useCallback((i: number, instant?: boolean) => {
    const { el, step, sign } = metrics();
    el.scrollTo({ left: sign * i * step, behavior: instant || matchMedia(REDUCED).matches ? "instant" : "smooth" });
  }, [metrics]);

  const go = (i: number) => scrollToIndex(loop ? (i > max ? 0 : i < 0 ? max : i) : Math.max(0, Math.min(max, i)));

  // Report the index once scrolling stops, so a smooth scroll across several slides fires once.
  const settle = useCallback(() => {
    if (drag.current) return;
    const { el, step, sign } = metrics();
    el.classList.remove("carousel__track--dragging");
    const i = Math.max(0, Math.min(max, Math.round((el.scrollLeft * sign) / step)));
    if (i === currentRef.current) return;
    currentRef.current = i;
    setCurrent(i);
    onIndexChange?.(i);
  }, [metrics, max, onIndexChange]);
  const queueSettle = () => { clearTimeout(settleTimer.current); settleTimer.current = window.setTimeout(settle, 100); };

  // The active dot follows the scroll position, so it moves with the scroll instead of after it.
  const trackDots = useCallback(() => {
    if (!dots.current) return;
    const { el, step, sign } = metrics();
    const pos = (el.scrollLeft * sign) / step;
    for (const [i, dot] of [...dots.current.children].entries()) (dot as HTMLElement).style.setProperty("--carousel-dot-active", String(Math.max(0, 1 - Math.abs(pos - i))));
  }, [metrics]);
  useEffect(trackDots);

  // Count that fits when minItemWidth is set.
  useEffect(() => {
    if (!minItemWidth) return;
    const el = track.current!;
    const ro = new ResizeObserver(() => {
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      setFit(Math.max(1, Math.floor((el.clientWidth + gap) / (minItemWidth + gap))));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [minItemWidth]);

  // Start at the initial index; afterwards follow the controlled index.
  const mounted = useRef(false);
  useEffect(() => {
    const target = index ?? (mounted.current ? undefined : defaultIndex);
    if (target !== undefined && (target !== currentRef.current || !mounted.current)) scrollToIndex(target, !mounted.current);
    mounted.current = true;
  }, [index, defaultIndex, scrollToIndex]);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const keys: Record<string, number> = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1 };
    if (e.key in keys) go(current + keys[e.key]);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(max);
    else return;
    e.preventDefault();
  };

  // Mouse drag; touch and trackpads scroll natively. Release projects the throw and snaps to the nearest slide.
  const onPointerDown = (e: PointerEvent) => {
    suppressClick.current = false;
    if (e.pointerType !== "mouse" || e.button !== 0 || max === 0) return;
    const el = track.current!;
    drag.current = { x: e.clientX, left: el.scrollLeft, lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false };
    const move = (ev: globalThis.PointerEvent) => {
      const d = drag.current!;
      if (!d.moved && Math.abs(ev.clientX - d.x) < 4) return;
      if (!d.moved) { d.moved = true; el.classList.add("carousel__track--dragging"); }
      const dt = Math.max(1, ev.timeStamp - d.lastT);
      d.v = 0.8 * ((ev.clientX - d.lastX) / dt) + 0.2 * d.v;
      d.lastX = ev.clientX;
      d.lastT = ev.timeStamp;
      el.scrollLeft = d.left - (ev.clientX - d.x);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      const d = drag.current!;
      drag.current = null;
      if (!d.moved) return;
      suppressClick.current = true;
      const { step, sign } = metrics();
      // ponytail: linear projection of the release velocity, enough for a throw feel without a physics loop.
      const projected = (el.scrollLeft - d.v * 250) * sign;
      scrollToIndex(Math.max(0, Math.min(max, Math.round(projected / step))));
      queueSettle();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const last = Math.min(count, current + n);
  const sides = buttonsPosition === "sides";
  const playButton = autoplay && !reduced;
  // Autoplay advances when the current dot's fill animation ends, so pausing the fill pauses the timer.
  // Hidden dots stay mounted (invisible) while autoplay runs, for that timer.
  const dotsEl = (
    <div ref={dots} className={cx("carousel__dots", hideDots && "carousel__dots--hidden")} onAnimationEnd={(e) => { if (e.animationName === "carousel-dot-fill") go(current >= max ? 0 : current + 1); }}>
      {Array.from({ length: max + 1 }, (_, i) => (
        <button key={i} type="button" className="carousel__dot" aria-label={`Go to slide ${i + 1}`} aria-current={i === current || undefined} onClick={() => go(i)} />
      ))}
    </div>
  );
  const prev = <Button size="sm" className="carousel__step" icon="chevronLeft" aria-label="Previous slide" disabled={!loop && current === 0} onClick={() => go(current - 1)} />;
  const next = <Button size="sm" className="carousel__step" icon="chevronRight" aria-label="Next slide" disabled={!loop && current === max} onClick={() => go(current + 1)} />;
  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cx("carousel", sides && max > 0 && "carousel--sides", autoplaying && "carousel--autoplay", autoplaying && !running && "carousel--paused", className)}
      style={{ "--carousel-per-view": n, "--carousel-interval": `${interval}ms`, ...style } as CSSProperties}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
      {...rest}
    >
      {sides && max > 0 && prev}
      <div
        ref={track}
        className="carousel__track"
        tabIndex={0}
        onScroll={() => { trackDots(); queueSettle(); }}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onClickCapture={(e) => { if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); suppressClick.current = false; } }}
        onDragStart={(e) => e.preventDefault()}
      >
        {items.map((child, i) => (
          <div key={i} className="carousel__slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`}>{child}</div>
        ))}
      </div>
      {sides && max > 0 && next}
      {hideDots && autoplaying && dotsEl}
      {max > 0 && (!sides || !hideDots || playButton) && (
        <div className="carousel__controls">
          {!hideDots && dotsEl}
          {playButton && <Button size="sm" variant="ghost" icon={playing ? "pause" : "play"} aria-label={playing ? "Stop automatic slide show" : "Start automatic slide show"} onClick={() => setPlaying(!playing)} />}
          {!sides && prev}
          {!sides && next}
        </div>
      )}
      <span className="visually-hidden" aria-live={running ? "off" : "polite"} aria-atomic="true">
        {n > 1 ? `Slides ${current + 1} to ${last} of ${count}` : `Slide ${current + 1} of ${count}`}
      </span>
    </section>
  );
}
