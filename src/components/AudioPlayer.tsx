"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "./Button";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { Waveform } from "./Waveform";

export type AudioPlayerProps = {
  src: string;
  /** Precomputed bar heights (0 to 1). Without them the file is decoded in the browser for the preview. */
  peaks?: number[];
  /** Bars decoded from src when there are no peaks. */
  bars?: number;
  /** Show a button that cycles the playback speed. */
  speed?: boolean;
  /** Show a download button; a string sets the file name. */
  download?: boolean | string;
  size?: "sm" | "md" | "lg";
  /** Accessible name of the player, e.g. "Voice message from Ada". */
  label?: string;
  className?: string;
};

const SPEEDS = [1, 1.5, 2];

/** 75 → "1:15", 3725 → "1:02:05". */
export function formatTime(seconds: number) {
  const s = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  const mmss = `${Math.floor((s % 3600) / 60)}:${String(s % 60).padStart(2, "0")}`;
  return s >= 3600 ? `${Math.floor(s / 3600)}:${mmss.padStart(5, "0")}` : mmss;
}

// The element playing right now, so starting one player pauses the other.
let playing: HTMLMediaElement | null = null;

/**
 * Play/pause, a Waveform to seek, the time and optional speed and download, on a native audio element.
 * Compact enough for a voice message in a chat. Starting one player pauses any other on the page.
 */
export function AudioPlayer({ src, peaks, bars = 40, speed, download, size = "md", label, className }: AudioPlayerProps) {
  const t = useLabels();
  const audio = useRef<HTMLAudioElement>(null);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);

  // While playing, follow the clock every frame so the waveform fills smoothly; timeupdate is too coarse.
  useEffect(() => {
    if (paused) return;
    let frame = requestAnimationFrame(function tick() {
      setTime(audio.current!.currentTime);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [paused]);

  useEffect(() => {
    const el = audio.current!;
    // Metadata can load before hydration attaches onLoadedMetadata.
    if (el.readyState > 0) setDuration(el.duration);
    return () => { if (playing === el) playing = null; };
  }, []);

  const toggle = () => {
    const el = audio.current!;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };
  const seek = (t: number) => {
    audio.current!.currentTime = t;
    setTime(t);
  };
  // Space plays and pauses from anywhere in the player except its buttons, which Space already presses.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== " " || (e.target as HTMLElement).closest("button, a")) return;
    e.preventDefault();
    toggle();
  };

  const btn = size === "lg" ? "md" : "sm";
  return (
    <div role="group" aria-label={label ?? t.audio} className={cx("audio-player", size !== "md" && `audio-player--${size}`, className)} onKeyDown={onKeyDown}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onPlay={(e) => {
          if (playing && playing !== e.currentTarget) playing.pause();
          playing = e.currentTarget;
          setPaused(false);
        }}
        onPause={() => setPaused(true)}
        // Back to the start, ready to play again, like a voice message.
        onEnded={() => seek(0)}
      />
      <Button className="audio-player__play" variant="fill" color="primary" size={btn} icon={paused ? "play" : "pause"} aria-label={paused ? t.play : t.pause} onClick={toggle} />
      <Waveform
        className="audio-player__waveform"
        peaks={peaks}
        src={peaks ? undefined : src}
        bars={bars}
        size={size}
        value={time}
        max={duration || 1}
        step={5}
        onChange={seek}
        formatValue={(at) => t.countOf(formatTime(at), formatTime(duration))}
      />
      <span className="audio-player__time">{formatTime(time)} / {formatTime(duration)}</span>
      {speed && (
        <Button className="audio-player__speed" variant="ghost" size={btn} aria-label={t.playbackSpeed(rate)} onClick={() => {
          const next = SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length];
          audio.current!.playbackRate = next;
          setRate(next);
        }}>{rate}×</Button>
      )}
      {download && <Button variant="ghost" size={btn} icon="download" aria-label={t.download} onClick={() => {
        // A temporary link with the download attribute; cross-origin files without CORS open instead.
        const a = Object.assign(document.createElement("a"), { href: src, download: typeof download === "string" ? download : "" });
        a.click();
      }} />}
    </div>
  );
}
