"use client";

import { Children, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";

export type MarqueeProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** Each child is one item in the row. */
  children: ReactNode;
  /** Speed in px per second. */
  speed?: number;
  /** Direction the row moves. */
  direction?: "left" | "right";
};

/** A seamless, continuously moving row (e.g. logos). Pauses on hover and focus, and stands still under reduced motion. */
export function Marquee({ children, speed = 50, direction = "left", className, style, "aria-label": label, ...rest }: MarqueeProps) {
  const t = useLabels();
  const items = Children.toArray(children);
  const viewport = useRef<HTMLDivElement>(null);
  const [{ copies, width }, setSize] = useState({ copies: 2, width: 0 });

  // Enough copies to cover the viewport plus one, so the loop never shows a gap.
  useEffect(() => {
    const el = viewport.current!;
    const group = el.querySelector<HTMLElement>(".marquee__group")!;
    const ro = new ResizeObserver(() => {
      const w = group.offsetWidth;
      if (w) setSize({ width: w, copies: Math.max(2, Math.ceil(el.clientWidth / w) + 1) });
    });
    ro.observe(el);
    ro.observe(group);
    return () => ro.disconnect();
  }, []);

  return (
    <section role="marquee" aria-label={label ?? t.marquee} className={cx("marquee", direction === "right" && "marquee--reverse", className)} style={style} {...rest}>
      <div ref={viewport} className="marquee__viewport">
        <div className="marquee__track" style={{ "--marquee-shift": `${width}px`, "--marquee-duration": `${width / speed}s` } as CSSProperties}>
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
