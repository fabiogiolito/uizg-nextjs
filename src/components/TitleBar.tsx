"use client";

import type { ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { useLabels } from "./Locale";
import { Text } from "./Text";

export type TitleBarProps = {
  /** Centered window title, truncated when space runs out. */
  title?: ReactNode;
  /** Start side, after the traffic lights: sidebar toggle, back and forward. */
  leading?: ReactNode;
  /** End side, before any window controls: search, share, account. */
  trailing?: ReactNode;
  /** macOS traffic lights at the start. true leaves room for the real ones of a frameless window; "show" draws them, for mockups and web previews. */
  trafficLights?: boolean | "show";
  /** Draw minimize, maximize and close at the end, for frameless windows on Windows and Linux. */
  windowControls?: { onMinimize?: () => void; onMaximize?: () => void; onClose?: () => void };
  className?: string;
};

/**
 * The top strip of a frameless desktop window (Electron, Tauri). The bar is a drag region that moves
 * the window; buttons, inputs and links inside stay clickable. On the web it is a plain header row.
 */
export function TitleBar({ title, leading, trailing, trafficLights, windowControls, className }: TitleBarProps) {
  const t = useLabels();
  return (
    <header className={cx("title-bar", trafficLights && "title-bar--traffic-lights", className)}>
      {trafficLights === "show" && (
        <span className="title-bar__lights" aria-hidden>
          <span /><span /><span />
        </span>
      )}
      <div className="title-bar__leading">{leading}</div>
      {title && (
        <Text as="div" size="sm" weight="medium" tone="muted" className="title-bar__title">
          {title}
        </Text>
      )}
      <div className="title-bar__trailing">
        {trailing}
        {windowControls && (
          <div className="title-bar__controls">
            {windowControls.onMinimize && <Button variant="ghost" icon="minus" aria-label={t.minimize} className="title-bar__control" onClick={windowControls.onMinimize} />}
            {windowControls.onMaximize && <Button variant="ghost" icon="square" aria-label={t.maximize} className="title-bar__control" onClick={windowControls.onMaximize} />}
            {windowControls.onClose && <Button variant="ghost" icon="x" aria-label={t.close} className="title-bar__control title-bar__control--close" onClick={windowControls.onClose} />}
          </div>
        )}
      </div>
    </header>
  );
}
