"use client";

import { useEffect, useRef, useState } from "react";
import type { SlotShape } from "@/lib/photos/pageSlots";
import { useLanguage } from "@/i18n/useLanguage";

const GALLERY_PREVIEWS: SlotShape[] = [
  { label: "photoStrip", ratio: 4 / 3 },
  { label: "galleryCover", ratio: 2 },
];

/**
 * Lets the couple choose which part of a photo stays visible when the website
 * crops it into a frame (stored as a focus point in percent, used as CSS
 * object-position). Drag the photo inside the frame; the smaller previews show
 * the other shapes the website uses.
 */
export function PositionEditor({
  url,
  alt,
  initial,
  frameRatio = 4 / 3,
  previews = GALLERY_PREVIEWS,
  onCancel,
  onSave,
}: {
  url: string;
  alt: string;
  initial: { x: number; y: number };
  /** Shape of the big drag frame (width ÷ height). */
  frameRatio?: number;
  /** The shapes the website shows this photo in. */
  previews?: SlotShape[];
  onCancel: () => void;
  onSave: (focus: { x: number; y: number }) => void;
}) {
  const [focus, setFocus] = useState(initial);
  const { t } = useLanguage();
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const position = `${focus.x}% ${focus.y}%`;

  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cancelRef.current();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, []);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const frame = frameRef.current;
    if (!frame || !natural || e.button !== 0) return;
    e.preventDefault();
    frame.setPointerCapture(e.pointerId);
    const { width: fw, height: fh } = frame.getBoundingClientRect();
    // How far the photo sticks out of the frame (object-fit: cover), per axis.
    const scale = Math.max(fw / natural.w, fh / natural.h);
    const spareX = natural.w * scale - fw;
    const spareY = natural.h * scale - fh;
    const start = { px: e.clientX, py: e.clientY, ...focus };
    const clamp = (v: number) => Math.min(100, Math.max(0, Math.round(v * 10) / 10));

    const onMove = (ev: PointerEvent) => {
      // Dragging the photo down reveals more of its top, so the focus moves up.
      setFocus({
        x: spareX > 0 ? clamp(start.x - ((ev.clientX - start.px) / spareX) * 100) : start.x,
        y: spareY > 0 ? clamp(start.y - ((ev.clientY - start.py) / spareY) * 100) : start.y,
      });
    };
    const onUp = () => {
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerup", onUp);
      frame.removeEventListener("pointercancel", onUp);
    };
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerup", onUp);
    frame.addEventListener("pointercancel", onUp);
  }

  // Keyboard: arrow keys nudge the photo.
  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 10 : 2;
    const d = { ArrowUp: [0, step], ArrowDown: [0, -step], ArrowLeft: [step, 0], ArrowRight: [-step, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    setFocus((f) => ({ x: Math.min(100, Math.max(0, f.x + d[0])), y: Math.min(100, Math.max(0, f.y + d[1])) }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/50 p-3 backdrop-blur-sm sm:p-6" onPointerDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="position-title"
        tabIndex={-1}
        className="max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl bg-ivory p-4 shadow-2xl outline-none sm:p-6"
      >
        <h2 id="position-title" className="font-display text-2xl font-semibold">
          {t("dashboard.position.title")}
        </h2>
        <p className="mt-1 text-sm text-cocoa-soft">{t("dashboard.position.intro")}</p>

        <div
          ref={frameRef}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          tabIndex={0}
          role="slider"
          aria-label={t("dashboard.position.sliderLabel")}
          aria-valuetext={t("dashboard.position.valueText", { x: Math.round(focus.x), y: Math.round(focus.y) })}
          style={{ width: `min(100%, calc(44vh * ${frameRatio}))`, aspectRatio: frameRatio }}
          className="relative mx-auto mt-4 cursor-grab touch-none select-none overflow-hidden rounded-2xl bg-cream outline-none ring-gold-deep focus-visible:ring-2 active:cursor-grabbing"
        >
          <img
            src={url}
            alt={alt}
            draggable={false}
            onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            className="pointer-events-none h-full w-full object-cover"
            style={{ objectPosition: position }}
          />
          <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-cocoa/70 px-3 py-1 text-xs text-ivory">
            {t("dashboard.position.dragHint")}
          </span>
        </div>

        <div className={`mx-auto mt-4 grid gap-3 ${previews.length > 1 ? "max-w-md grid-cols-2" : "max-w-[220px] grid-cols-1"}`}>
          {previews.map(({ label, ratio, round }) => (
            <figure key={label}>
              <div className={`overflow-hidden bg-cream ${round ? "mx-auto w-28 rounded-full" : "rounded-xl"}`} style={{ aspectRatio: ratio }}>
                <img src={url} alt="" draggable={false} className="h-full w-full object-cover" style={{ objectPosition: position }} />
              </div>
              <figcaption className={`mt-1 text-xs text-cocoa-soft ${round ? "text-center" : ""}`}>{t(`dashboard.position.shapes.${label}`)}</figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setFocus({ x: 50, y: 50 })} className="dash-btn dash-btn-ghost">
            {t("dashboard.position.reset")}
          </button>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={onCancel} className="dash-btn dash-btn-outline">
              {t("dashboard.cancel")}
            </button>
            <button type="button" onClick={() => onSave(focus)} className="dash-btn dash-btn-primary">
              {t("dashboard.position.save")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
