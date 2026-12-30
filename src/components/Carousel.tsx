"use client";

import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Button } from "./Button";
import { cx } from "./cx";

export type CarouselProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** Each child is one slide. */
  children: ReactNode;
  /** Slides visible at once. Ignored when minItemWidth is set. */
  perView?: number;
  /** Fit as many slides as possible at least this wide (px), so the count adapts to the width. */
  minItemWidth?: number;
  /**
   * Next on the last slide goes back to the first, and previous on the first goes to the last. `true` scrolls all the
   * way back; "seamless" keeps moving the same way, using copies of the slides at both ends.
   */
  loop?: boolean | "seamless";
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
const noSubscribe = () => () => {};
const mod = (a: number, b: number) => ((a % b) + b) % b;

/** Scrolls a row of any items: native scroll with snap, buttons, dots, mouse drag, arrows, loop and autoplay. */
export function Carousel({ children, perView = 1, minItemWidth, loop, autoplay, interval = 5000, paused = false, index, defaultIndex = 0, onIndexChange, hideDots, buttonsPosition = "end", className, style, "aria-label": label = "Carousel", ...rest }: CarouselProps) {
  const items = Children.toArray(children);
  const count = items.length;
  const track = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(perView);
  const n = Math.max(1, Math.min(minItemWidth ? fit : perView, count));
  // Seamless: any slide can come first, with `lead` inert copies before and after the real slides. Positions below count
  // from the first real slide, so copies are at -lead to -1 and from count on. The server renders no copies, as it
  // can't scroll past them.
  const seamless = loop === "seamless" && count > n;
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const lead = seamless && hydrated ? Math.min(count, 2 * n) : 0;
  const max = seamless ? count - 1 : Math.max(0, count - n);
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

  // Past the last full view, the first real slides move onto their copies, so what you see at rest can be clicked and focused.
  const place = useCallback((pos: number) => {
    const { el, sign } = metrics();
    for (let i = 0; i < count; i++) {
      const slide = el.children[lead + i] as HTMLElement;
      slide.style.translate = lead && i < pos + n - count - 0.01 ? `calc(${sign * count} * (100% + var(--carousel-gap)))` : "";
    }
  }, [metrics, lead, count, n]);

  const jumpTo = useCallback((pos: number) => {
    const { el, step, sign } = metrics();
    place(pos);
    el.scrollLeft = sign * (pos + lead) * step;
  }, [metrics, place, lead]);

  // The scroll position in slides. In seamless mode, first swaps a copy in view for the real slides, which look the same.
  const position = useCallback(() => {
    const { el, step, sign } = metrics();
    const pos = (el.scrollLeft * sign) / step - lead;
    if (!lead || (pos > -0.02 && pos < count - 0.02)) return pos;
    // Snapping would pull a jump in the middle of a scroll to the nearest slide; settle turns it back on.
    el.style.scrollSnapType = "none";
    jumpTo(mod(pos, count));
    return mod(pos, count);
  }, [metrics, jumpTo, lead, count]);

  const scrollToPosition = useCallback((pos: number, instant?: boolean) => {
    const { el, step, sign } = metrics();
    el.scrollTo({ left: sign * (pos + lead) * step, behavior: instant || matchMedia(REDUCED).matches ? "instant" : "smooth" });
  }, [metrics, lead]);

  const scrollToIndex = useCallback((i: number, instant?: boolean) => {
    if (!lead || instant) return scrollToPosition(i, instant);
    // The shorter way round, where the copies reach that far.
    const from = position();
    const options = [i, i - count, i + count].filter((p) => p >= -lead && p <= count + lead - n);
    scrollToPosition(options.reduce((a, b) => (Math.abs(b - from) < Math.abs(a - from) ? b : a)));
  }, [scrollToPosition, position, lead, count, n]);

  const go = (i: number) => scrollToIndex(loop ? (i > max ? 0 : i < 0 ? max : i) : Math.max(0, Math.min(max, i)));
  const goBy = (by: 1 | -1) => {
    if (!lead) return go(current + by);
    scrollToPosition(Math.round(position()) + by);
    queueSettle();
  };

  // Report the index once scrolling stops, so a smooth scroll across several slides fires once.
  const settle = useCallback(() => {
    if (drag.current) return;
    const { el, step, sign } = metrics();
    el.classList.remove("carousel__track--dragging");
    el.style.scrollSnapType = "";
    const pos = (el.scrollLeft * sign) / step - lead;
    const i = lead ? mod(Math.round(pos), count) : Math.max(0, Math.min(max, Math.round(pos)));
    // At rest on a copy: swap to the real slide. Off a slide, a finger is still holding the row, so leave it be.
    if (lead && i !== Math.round(pos) && Math.abs(pos - Math.round(pos)) < 0.05) jumpTo(i);
    if (i === currentRef.current) return;
    currentRef.current = i;
    setCurrent(i);
    onIndexChange?.(i);
  }, [metrics, jumpTo, max, lead, count, onIndexChange]);
  const queueSettle = () => { clearTimeout(settleTimer.current); settleTimer.current = window.setTimeout(settle, 100); };

  // The active dot follows the scroll position, so it moves with the scroll instead of after it.
  const trackDots = useCallback(() => {
    const { el, step, sign } = metrics();
    const pos = (el.scrollLeft * sign) / step - lead;
    if (loop === "seamless") place(pos);
    if (!dots.current) return;
    for (const [i, dot] of [...dots.current.children].entries()) {
      const away = lead ? Math.min(mod(pos - i, count), mod(i - pos, count)) : Math.abs(pos - i);
      (dot as HTMLElement).style.setProperty("--carousel-dot-active", String(Math.max(0, 1 - away)));
    }
  }, [metrics, place, loop, lead, count]);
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

  // Copies added before the first slide move everything along, so stay on the current slide.
  useLayoutEffect(() => {
    if (lead) jumpTo(currentRef.current);
  }, [lead, jumpTo]);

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
    if (e.key in keys) goBy(keys[e.key] as 1 | -1);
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
      if (lead) {
        const { step, sign } = metrics();
        const pos = ((d.left - (ev.clientX - d.x)) * sign) / step - lead;
        d.left += (mod(pos, count) - pos) * step * sign;
        place(mod(pos, count));
      }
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
      scrollToPosition(Math.max(-lead, Math.min(lead ? count + lead - n : max, Math.round(projected / step) - lead)));
      queueSettle();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const last = seamless ? mod(current + n - 1, count) + 1 : Math.min(count, current + n);
  const sides = buttonsPosition === "sides";
  const playButton = autoplay && !reduced;
  // Autoplay advances when the current dot's fill animation ends, so pausing the fill pauses the timer.
  // Hidden dots stay mounted (invisible) while autoplay runs, for that timer.
  const dotsEl = (
    <div ref={dots} className={cx("carousel__dots", hideDots && "carousel__dots--hidden")} onAnimationEnd={(e) => { if (e.animationName === "carousel-dot-fill") { if (lead) goBy(1); else go(current >= max ? 0 : current + 1); } }}>
      {Array.from({ length: max + 1 }, (_, i) => (
        <button key={i} type="button" className="carousel__dot" aria-label={`Go to slide ${i + 1}`} aria-current={i === current || undefined} onClick={() => go(i)} />
      ))}
    </div>
  );
  const prev = <Button size="sm" className="carousel__step" icon="chevronLeft" aria-label="Previous slide" disabled={!loop && current === 0} onClick={() => goBy(-1)} />;
  const next = <Button size="sm" className="carousel__step" icon="chevronRight" aria-label="Next slide" disabled={!loop && current === max} onClick={() => goBy(1)} />;
  const copies = (from: number, side: string) => items.slice(from, from + lead).map((child, i) => <div key={`${side}${i}`} className="carousel__slide" aria-hidden inert>{child}</div>);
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
        {lead > 0 && copies(count - lead, "before")}
        {items.map((child, i) => (
          <div key={i} className="carousel__slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`}>{child}</div>
        ))}
        {lead > 0 && copies(0, "after")}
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
