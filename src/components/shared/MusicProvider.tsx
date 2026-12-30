"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { wedding } from "@/data/wedding";

/**
 * Background music, mounted once in the root layout so playback continues
 * across client-side navigation between invitation pages.
 *
 * - On by default (`wedding.music.defaultOn`). Browsers forbid sound before
 *   the visitor interacts, so we try to play on load and, if blocked, start
 *   on the first tap / click / key press anywhere on the page.
 * - The guest's on/off choice is remembered for the browser session.
 * - Silent in the couple's dashboard (/dashboard).
 */

const isDashboard = (path: string | null) => path === "/dashboard" || Boolean(path?.startsWith("/dashboard/"));

const STORAGE_KEY = "everafter:music";
const GESTURES = ["pointerdown", "touchend", "keydown", "click"] as const;

interface MusicContextValue {
  /** The guest's preference — what the toggle shows. */
  isOn: boolean;
  /** Whether sound is actually playing right now. */
  isPlaying: boolean;
  /** Toggle playback. Call from a click handler. */
  toggle: () => void;
  play: () => void;
  pause: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // Deterministic initial value (matches server render); session choice is applied after mount.
  const [isOn, setIsOn] = useState<boolean>(wedding.music.defaultOn);
  const isOnRef = useRef(isOn);
  isOnRef.current = isOn;

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio(wedding.music.src);
      audio.loop = true;
      audio.preload = "auto";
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

  /** Try to start sound; resolves false if the browser blocks it. */
  const attemptPlay = useCallback(async () => {
    const audio = getAudio();
    try {
      await audio.play();
      // Switched back on during the fade-out: it never stopped, so no "play" event comes.
      setIsPlaying(true);
      fadeTo(audio, wedding.music.volume);
      return true;
    } catch {
      setIsPlaying(false);
      return false;
    }
  }, [fadeTo, getAudio]);

  const play = useCallback(() => {
    setIsOn(true);
    sessionStorage.setItem(STORAGE_KEY, "on");
    void attemptPlay();
  }, [attemptPlay]);

  const pause = useCallback(() => {
    setIsOn(false);
    sessionStorage.setItem(STORAGE_KEY, "off");
    const audio = audioRef.current;
    if (!audio) return;
    fadeTo(audio, 0, () => audio.pause());
    setIsPlaying(false);
  }, [fadeTo]);

  const toggle = useCallback(() => {
    // "On" but blocked by the browser → this click is the gesture that starts it.
    if (isOn && isPlaying) pause();
    else play();
  }, [isOn, isPlaying, pause, play]);

  // On load: apply the session choice, then try to play; if blocked, start on the first gesture.
  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    const wantOn = saved ? saved === "on" : wedding.music.defaultOn;
    setIsOn(wantOn);
    if (!wantOn || isDashboard(window.location.pathname)) return;

    let done = false;
    const cleanup = () => GESTURES.forEach((g) => window.removeEventListener(g, onGesture, true));
    const onGesture = (e: Event) => {
      if (done) return;
      // The music toggle handles its own click.
      if ((e.target as HTMLElement | null)?.closest?.("[data-music-toggle]")) return cleanup();
      if (!isOnRef.current) return cleanup();
      void attemptPlay().then((ok) => {
        if (ok) {
          done = true;
          cleanup();
        }
      });
    };

    void attemptPlay().then((ok) => {
      if (ok) return;
      GESTURES.forEach((g) => window.addEventListener(g, onGesture, { capture: true, passive: true }));
    });
    return cleanup;
  }, [attemptPlay]);

  // Entering the dashboard silences the invitation's music.
  const pathname = usePathname();
  useEffect(() => {
    if (isDashboard(pathname)) audioRef.current?.pause();
  }, [pathname]);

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

  const value = useMemo(() => ({ isOn, isPlaying, toggle, play, pause }), [isOn, isPlaying, toggle, play, pause]);
  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic must be used inside <MusicProvider>");
  return ctx;
}
