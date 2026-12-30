"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { formatTime } from "./AudioPlayer";
import { Button } from "./Button";
import { cx } from "./cx";
import { useLabels } from "./Locale";
import { Slider } from "./Slider";
import { Spinner } from "./Spinner";

export type VideoTrack = { src: string; label: string; srcLang: string; default?: boolean };

export type VideoPlayerProps = {
  src: string;
  /** Image shown before the video plays. */
  poster?: string;
  /** Captions files (WebVTT). The captions button turns the first one, or the default one, on and off. */
  tracks?: VideoTrack[];
  /** Accessible name of the player. */
  label?: string;
  /** Plays with no sound and hides the volume controls. */
  muted?: boolean;
  /** Plays muted while at least half the player is in view and pauses when it leaves. Off under prefers-reduced-motion. */
  autoplay?: boolean;
  /** No playback-speed button. */
  hideSpeed?: boolean;
  /** No picture-in-picture button. */
  hidePip?: boolean;
  /** No fullscreen button. */
  hideFullscreen?: boolean;
  /** No control bar: click the video or press Space or Enter to play and pause, with a restart button in the corner. */
  hideTrack?: boolean;
  className?: string;
};

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];
/** How long the pointer can rest before the controls fade out while playing. */
const IDLE_MS = 2500;
const noop = () => () => {};
const useSupported = (check: () => boolean) => useSyncExternalStore(noop, check, () => false);

/**
 * A native video with custom controls over it: play, seek, time, volume, speed, captions,
 * picture-in-picture and fullscreen. The controls fade out while playing and come back on pointer
 * movement or keyboard focus. Shortcuts while focus is in the player: Space or K play and pause,
 * J and L jump 10 seconds, arrows 5, M mutes, F goes fullscreen, C toggles captions.
 */
export function VideoPlayer({ src, poster, tracks = [], label: labelProp, muted: silent, autoplay, hideSpeed, hidePip, hideFullscreen, hideTrack, className }: VideoPlayerProps) {
  const t = useLabels();
  const label = labelProp ?? t.video;
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [paused, setPaused] = useState(true);
  const [started, setStarted] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [idle, setIdle] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [pip, setPip] = useState(false);
  const captionIndex = Math.max(0, tracks.findIndex((t) => t.default));
  const [captions, setCaptions] = useState(tracks.some((t) => t.default));
  const canFullscreen = useSupported(() => document.fullscreenEnabled);
  const canPip = useSupported(() => document.pictureInPictureEnabled);

  useEffect(() => {
    const list = video.current!.textTracks;
    for (let i = 0; i < list.length; i++) list[i].mode = captions && i === captionIndex ? "showing" : "disabled";
  }, [captions, captionIndex, tracks.length]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    const v = video.current!;
    // Metadata can load before hydration attaches onLoadedMetadata.
    if (v.readyState > 0) setDuration(v.duration);
    const on = () => setPip(true);
    const off = () => setPip(false);
    v.addEventListener("enterpictureinpicture", on);
    v.addEventListener("leavepictureinpicture", off);
    return () => { v.removeEventListener("enterpictureinpicture", on); v.removeEventListener("leavepictureinpicture", off); };
  }, []);

  // Browsers only autoplay muted video; the user can unmute afterwards unless `muted` is set.
  useEffect(() => {
    if (silent || autoplay) video.current!.muted = true;
  }, [silent, autoplay]);

  useEffect(() => {
    if (!autoplay) return;
    const v = video.current!;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) v.pause();
      else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
    }, { threshold: 0.5 });
    io.observe(v);
    return () => io.disconnect();
  }, [autoplay]);

  // While playing the controls fade after the pointer rests; paused, they stay.
  const wake = () => {
    setIdle(false);
    clearTimeout(idleTimer.current);
    if (!video.current!.paused) idleTimer.current = setTimeout(() => setIdle(true), IDLE_MS);
  };
  useEffect(() => () => clearTimeout(idleTimer.current), []);

  const el = () => video.current!;
  const toggle = () => (el().paused ? el().play().catch(() => {}) : el().pause());
  const seek = (t: number) => {
    el().currentTime = Math.min(Math.max(t, 0), el().duration || 0);
    setTime(el().currentTime);
  };
  const toggleMute = () => {
    // Unmuting at zero volume would stay silent, so it brings the volume back up.
    if (el().muted || el().volume === 0) {
      el().muted = false;
      if (el().volume === 0) el().volume = 1;
    } else el().muted = true;
  };
  const toggleFullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : root.current!.requestFullscreen()).catch(() => {});
  const togglePip = () => (document.pictureInPictureElement ? document.exitPictureInPicture() : el().requestPictureInPicture()).catch(() => {});

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement;
    const onButton = !!target.closest("button, a");
    // The volume slider keeps its own arrows; the seek bar's arrows jump like everywhere else in the player.
    const onVolume = !!target.closest(".video-player__volume");
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const actions: Record<string, (() => void) | undefined> = {
      " ": onButton ? undefined : toggle,
      Enter: hideTrack && !onButton ? toggle : undefined,
      k: toggle,
      j: () => seek(el().currentTime - 10),
      l: () => seek(el().currentTime + 10),
      ArrowLeft: onVolume ? undefined : () => seek(el().currentTime - 5),
      ArrowRight: onVolume ? undefined : () => seek(el().currentTime + 5),
      m: silent ? undefined : toggleMute,
      f: canFullscreen && !hideFullscreen ? toggleFullscreen : undefined,
      c: tracks.length ? () => setCaptions((c) => !c) : undefined,
    };
    const action = actions[key];
    if (!action) return;
    e.preventDefault();
    e.stopPropagation(); // the seek Slider would otherwise move by its own step too
    action();
    wake();
  };

  const btn = { variant: "ghost", size: "sm" } as const;
  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      tabIndex={0}
      className={cx("video-player", idle && "video-player--idle", fullscreen && "video-player--fullscreen", className)}
      onKeyDownCapture={onKeyDown}
      onPointerMove={wake}
      onPointerLeave={() => !el().paused && setIdle(true)}
    >
      <video
        ref={video}
        className="video-player__video"
        src={src}
        poster={poster}
        preload="metadata"
        playsInline
        onClick={toggle}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onPlay={() => { setPaused(false); setStarted(true); wake(); }}
        onPause={() => { setPaused(true); setIdle(false); }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onVolumeChange={(e) => { setVolume(e.currentTarget.volume); setMuted(e.currentTarget.muted); }}
        onRateChange={(e) => setRate(e.currentTarget.playbackRate)}
      >
        {tracks.map((t) => <track key={t.src} kind="captions" src={t.src} label={t.label} srcLang={t.srcLang} />)}
      </video>
      {waiting && <div className="video-player__center"><Spinner size="lg" label={t.buffering} /></div>}
      {(hideTrack ? paused : !started) && !waiting && (
        <div className="video-player__center">
          <Button className="video-player__big-play" variant="fill" color="primary" size="lg" icon="play" aria-label={t.play} onClick={toggle} />
        </div>
      )}
      {hideTrack ? (
        <div className="video-player__corner">
          <Button {...btn} icon="rotateCcw" aria-label={t.restart} onClick={() => { seek(0); el().play().catch(() => {}); }} />
        </div>
      ) : <div className="video-player__controls">
        <div className="video-player__seek">
          <Slider size="sm" min={0} max={duration || 1} step={0.1} value={time} onChange={seek} formatValue={(at) => t.countOf(formatTime(at), formatTime(duration))} aria-label={t.seek} />
        </div>
        <div className="video-player__bar">
          <Button {...btn} icon={paused ? "play" : "pause"} aria-label={paused ? t.play : t.pause} onClick={toggle} />
          {!silent && <>
          <Button {...btn} icon={muted || volume === 0 ? "volumeX" : volume < 0.5 ? "volume1" : "volume2"} aria-label={muted ? t.unmute : t.mute} onClick={toggleMute} />
          <div className="video-player__volume">
            <Slider size="sm" min={0} max={1} step={0.05} value={muted ? 0 : volume} onChange={(v) => { el().volume = v; el().muted = v === 0; }} formatValue={(v) => `${Math.round(v * 100)}%`} aria-label={t.volume} />
          </div>
          </>}
          <span className="video-player__time">{formatTime(time)} / {formatTime(duration)}</span>
          <span className="video-player__spacer" />
          {tracks.length > 0 && <Button {...btn} icon="captions" aria-label={t.captions} aria-pressed={captions} onClick={() => setCaptions((c) => !c)} />}
          {!hideSpeed && <Button {...btn} className="video-player__speed" aria-label={t.playbackSpeed(rate)} onClick={() => { el().playbackRate = SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length]; }}>{rate}×</Button>}
          {canPip && !hidePip && <Button {...btn} icon="pictureInPicture2" aria-label={t.pictureInPicture} aria-pressed={pip} onClick={togglePip} />}
          {canFullscreen && !hideFullscreen && <Button {...btn} icon={fullscreen ? "minimize" : "maximize"} aria-label={fullscreen ? t.exitFullScreen : t.fullScreen} onClick={toggleFullscreen} />}
        </div>
      </div>}
    </div>
  );
}
