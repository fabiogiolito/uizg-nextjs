"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";

export type WaveformProps = {
  /** Bar heights from 0 to 1, drawn as given. Wins over src. */
  peaks?: number[];
  /** Audio file to decode with the Web Audio API into `bars` peaks. */
  src?: string;
  /** Number of bars decoded from src. */
  bars?: number;
  /** Position from 0 to max. The bars up to it take the accent color. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** The end of the range, e.g. the duration in seconds. */
  max?: number;
  /** Arrow key step. Defaults to a twentieth of max. */
  step?: number;
  /** Text for screen readers, e.g. "0:12 of 0:30". */
  formatValue?: (value: number) => string;
  size?: "sm" | "md" | "lg";
  /** A picture of the audio, not a seek bar: no clicking, dragging or keys, and every bar in the accent color. */
  readOnly?: boolean;
  "aria-label"?: string;
  className?: string;
};

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

// Decoded peaks per src and bar count, so every waveform of the same file fetches and decodes it once.
const cache = new Map<string, Promise<number[]>>();

/** Fetches and decodes an audio file, then takes the loudest sample of each of `bars` slices, normalised to 0..1. */
export function decodePeaks(src: string, bars: number): Promise<number[]> {
  const key = `${bars}|${src}`;
  if (!cache.has(key)) {
    const promise = fetch(src)
      .then((r) => r.arrayBuffer())
      // An offline context decodes without an output device or a user gesture.
      .then((data) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data))
      .then((audio) => {
        const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
        const size = Math.max(1, Math.floor(audio.length / bars));
        const peaks = Array.from({ length: bars }, (_, b) => {
          let peak = 0;
          for (const ch of channels) for (let i = b * size, end = Math.min(i + size, ch.length); i < end; i++) peak = Math.max(peak, Math.abs(ch[i]));
          return peak;
        });
        const loudest = Math.max(...peaks) || 1;
        return peaks.map((p) => p / loudest);
      });
    promise.catch(() => cache.delete(key)); // a failed load can be retried
    cache.set(key, promise);
  }
  return cache.get(key)!;
}

/**
 * An audio waveform as rounded bars, played part in the accent color. It is a slider: click or drag to
 * seek, arrows to step, Home and End to jump. Pass precomputed peaks, or a src to decode in the browser.
 */
export function Waveform({ peaks, src, bars = 48, value, defaultValue = 0, onChange, max = 1, step, formatValue, size = "md", readOnly, className, ...rest }: WaveformProps) {
  const t = useLabels();
  const [decoded, setDecoded] = useState<{ key: string; peaks: number[] }>();
  const [internal, setInternal] = useState(defaultValue);
  const ref = useRef<HTMLDivElement>(null);
  const current = clamp(value ?? internal, 0, max);
  const key = `${bars}|${src}`;

  useEffect(() => {
    if (peaks || !src) return;
    let live = true;
    decodePeaks(src, bars).then(
      (p) => live && setDecoded({ key, peaks: p }),
      () => live && setDecoded({ key, peaks: [] }),
    );
    return () => { live = false; };
  }, [peaks, src, bars, key]);

  const loaded = peaks ?? (decoded?.key === key ? decoded.peaks : undefined);
  // While decoding (or after a failed decode) the bars sit flat at their minimum height.
  const heights = loaded?.length ? loaded : Array<number>(bars).fill(0);

  const set = (v: number) => {
    const next = clamp(v, 0, max);
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };
  const fromPointer = (clientX: number) => {
    const rect = ref.current!.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    return (getComputedStyle(ref.current!).direction === "rtl" ? 1 - ratio : ratio) * max;
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault(); // keeps text from being selected; focus moves below
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    set(fromPointer(e.clientX));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) set(fromPointer(e.clientX));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const s = step ?? max / 20;
    const map: Record<string, number> = { ArrowRight: current + s, ArrowUp: current + s, ArrowLeft: current - s, ArrowDown: current - s, PageUp: current + s * 2, PageDown: current - s * 2, Home: 0, End: max };
    if (!(e.key in map)) return;
    e.preventDefault();
    set(map[e.key]);
  };

  const row = heights.map((h, i) => <span key={i} className="waveform__bar" style={{ "--h": clamp(h, 0, 1) } as CSSProperties} />);
  if (readOnly) {
    return (
      <div role="img" aria-label={rest["aria-label"] ?? t.waveform} aria-busy={!loaded || undefined} className={cx("waveform", "waveform--readonly", size !== "md" && `waveform--${size}`, !loaded && "waveform--loading", className)}>
        <span className="waveform__bars" aria-hidden>{row}</span>
      </div>
    );
  }
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={rest["aria-label"] ?? t.seek}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={formatValue?.(current) ?? `${Math.round((current / max) * 100)}%`}
      aria-busy={!loaded || undefined}
      className={cx("waveform", size !== "md" && `waveform--${size}`, !loaded && "waveform--loading", className)}
      style={{ "--waveform-progress": max ? current / max : 0 } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onKeyDown={onKeyDown}
    >
      <span className="waveform__bars" aria-hidden>{row}</span>
      <span className="waveform__bars waveform__bars--played" aria-hidden>{row}</span>
    </div>
  );
}
