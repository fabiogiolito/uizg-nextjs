"use client";

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { cx } from "./cx";

export type TiltProps = {
  /** Most it leans, in degrees, with the cursor at an edge. */
  intensity?: number;
  className?: string;
  children: ReactNode;
};

/** Leans its content toward the cursor in 3D while the mouse is over it, and eases back flat on leave. Mouse only; off with reduced motion. */
export function Tilt({ intensity = 8, className, children }: TiltProps) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    // -0.5…0.5 from the center; the side under the cursor dips away.
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--tilt-x", `${-y * intensity * 2}deg`);
    el.style.setProperty("--tilt-y", `${x * intensity * 2}deg`);
    el.classList.add("tilt--active");
  };
  const leave = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
    el.classList.remove("tilt--active");
  };
  return (
    <div className={cx("tilt", className)} style={{ "--tilt-x": "0deg", "--tilt-y": "0deg" } as CSSProperties} onPointerMove={move} onPointerLeave={leave}>
      <div className="tilt__inner">{children}</div>
    </div>
  );
}
