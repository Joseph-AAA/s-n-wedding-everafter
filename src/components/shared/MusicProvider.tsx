"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { wedding } from "@/data/wedding";

/**
 * Background music, mounted once in the root layout so playback continues
 * across client-side navigation between invitation pages.
 *
 * - Never autoplays: playback only starts from a user gesture.
 * - The guest's on/off preference is remembered for the browser session. If
 *   they had music on and reload, it resumes on their next tap/click (a
 *   gesture), never before.
 */

const STORAGE_KEY = "everafter:music";

interface MusicContextValue {
  isPlaying: boolean;
  /** Toggle playback. Call from a click handler. */
  toggle: () => void;
  /** Start playback (from a user gesture). */
  play: () => void;
  pause: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio(wedding.music.src);
      audio.loop = true;
      audio.preload = "none";
      audio.volume = 0;
      audio.addEventListener("play", () => setIsPlaying(true));
      audio.addEventListener("pause", () => setIsPlaying(false));
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const fadeTo = useCallback((audio: HTMLAudioElement, target: number, onDone?: () => void) => {
    if (fadeRef.current) cancelAnimationFrame(fadeRef.current);
    const from = audio.volume;
    const start = performance.now();
    const duration = 900;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      audio.volume = Math.min(1, Math.max(0, from + (target - from) * t));
      if (t < 1) fadeRef.current = requestAnimationFrame(step);
      else onDone?.();
    };
    fadeRef.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback(() => {
    const audio = getAudio();
    sessionStorage.setItem(STORAGE_KEY, "on");
    audio
      .play()
      .then(() => fadeTo(audio, wedding.music.volume))
      .catch(() => setIsPlaying(false));
  }, [fadeTo, getAudio]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    sessionStorage.setItem(STORAGE_KEY, "off");
    if (!audio) return;
    fadeTo(audio, 0, () => audio.pause());
    setIsPlaying(false);
  }, [fadeTo]);

  const toggle = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, pause, play]);

  // Resume a remembered "on" preference on the first user gesture after reload.
  useEffect(() => {
    if (sessionStorage.getItem(STORAGE_KEY) !== "on") return;
    const resume = (e: Event) => {
      // Let explicit music-toggle clicks handle themselves.
      if ((e.target as HTMLElement | null)?.closest?.("[data-music-toggle]")) return;
      if (!audioRef.current || audioRef.current.paused) play();
    };
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, [play]);

  // Pause when the tab is hidden; resume when visible again if it was playing.
  useEffect(() => {
    let wasPlaying = false;
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        wasPlaying = !audio.paused;
        audio.pause();
      } else if (wasPlaying) {
        audio.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(
    () => () => {
      if (fadeRef.current) cancelAnimationFrame(fadeRef.current);
      audioRef.current?.pause();
    },
    [],
  );

  const value = useMemo(() => ({ isPlaying, toggle, play, pause }), [isPlaying, toggle, play, pause]);
  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic must be used inside <MusicProvider>");
  return ctx;
}
