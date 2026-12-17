"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { createPhotoUploads, deletePhoto, reorderPhotos, savePhotos, updatePhoto, type UploadedPhoto } from "@/app/dashboard/actions";
import { galleryCategoryIds, type GalleryCategoryId } from "@/data/gallery";
import { browserClient } from "@/lib/supabase/browser";
import { PHOTO_BUCKET } from "@/lib/supabase/env";
import { PositionEditor } from "./PositionEditor";
import { useConfirm } from "./ConfirmDialog";
import { preparePhoto } from "@/lib/photos/prepare";
import { useLanguage } from "@/i18n/useLanguage";

export interface ManagedPhoto {
  id: string;
  url: string;
  category: GalleryCategoryId;
  published: boolean;
  alt: string;
  /** Focus point in percent: which part stays visible when cropped. */
  focusX: number;
  focusY: number;
}

const BATCH = 30;
/** How long a finger must rest on a photo before it can be dragged. */
const LONG_PRESS_MS = 450;

type Filter = GalleryCategoryId | "all";

export function PhotoManager({ photos }: { photos: ManagedPhoto[] }) {
  const [items, setItems] = useState(photos);
  // Take fresh server data, except while our own changes are still saving
  // (an older refresh must not undo a newer drag).
  const saving = useRef(0);
  useEffect(() => {
    if (saving.current === 0) setItems(photos);
  }, [photos]);

  const [filter, setFilter] = useState<Filter>("all");
  const [uploadCategory, setUploadCategory] = useState<GalleryCategoryId>("pre-wedding");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();
  // Same names the guests see in the Gallery.
  const categoryName = (c: GalleryCategoryId) => t(`gallery.categories.${c}.label`);

  const shown = filter === "all" ? items : items.filter((p) => p.category === filter);
  const uploading = progress !== null;

  async function upload(files: File[]) {
    const images = files.filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (images.length === 0) return;
    setMessage(null);
    setProgress({ done: 0, total: images.length });
    const failed: string[] = [];
    let saved = 0;

    for (let start = 0; start < images.length; start += BATCH) {
      const group = images.slice(start, start + BATCH);
      const prepared: { file: File; blob: Blob; width: number; height: number }[] = [];
      for (const file of group) {
        try {
          prepared.push({ file, ...(await preparePhoto(file)) });
        } catch {
          failed.push(file.name);
          setProgress((p) => p && { ...p, done: p.done + 1 });
        }
      }
      if (prepared.length === 0) continue;

      try {
        const tickets = await createPhotoUploads(prepared.map(() => "image/jpeg"));
        const done: UploadedPhoto[] = [];
        for (let i = 0; i < prepared.length; i++) {
          const { file, blob, width, height } = prepared[i];
          const { error } = await browserClient().storage.from(PHOTO_BUCKET).uploadToSignedUrl(tickets[i].path, tickets[i].token, blob, { contentType: "image/jpeg" });
          if (error) failed.push(file.name);
          else done.push({ path: tickets[i].path, category: uploadCategory, width, height });
          setProgress((p) => p && { ...p, done: p.done + 1 });
        }
        if (done.length > 0) {
          await savePhotos(done);
          saved += done.length;
        }
      } catch {
        failed.push(...prepared.map((p) => p.file.name));
      }
    }

    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
    if (failed.length === 0) setMessage({ tone: "ok", text: t("dashboard.photos.added", { count: saved, category: categoryName(uploadCategory) }) });
    else
      setMessage({
        tone: "error",
        text: t("dashboard.photos.partial", { saved, failed: failed.length, names: `${failed.slice(0, 3).join(", ")}${failed.length > 3 ? "…" : ""}` }),
      });
  }

  function run(task: () => Promise<void>, undo: ManagedPhoto[]) {
    saving.current++;
    startTransition(async () => {
      try {
        await task();
      } catch {
        setItems(undo);
        setMessage({ tone: "error", text: t("dashboard.saveError") });
      } finally {
        saving.current--;
      }
    });
  }

  const [adjusting, setAdjusting] = useState<ManagedPhoto | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  function change(id: string, patch: Partial<Pick<ManagedPhoto, "category" | "published" | "focusX" | "focusY">>) {
    const before = items;
    setItems(items.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    run(() => updatePhoto(id, patch), before);
  }

  function move(id: string, dir: -1 | 1) {
    // Swap with the neighbour in the current view; save the full order.
    const i = shown.findIndex((p) => p.id === id);
    const other = shown[i + dir];
    if (!other) return;
    const before = items;
    const next = [...items];
    const a = next.findIndex((p) => p.id === id);
    const b = next.findIndex((p) => p.id === other.id);
    [next[a], next[b]] = [next[b], next[a]];
    setItems(next);
    run(() => reorderPhotos(next.map((p) => p.id)), before);
  }

  // ── Drag to reorder ──────────────────────────────────────────────────────
  // Pointer events, so it works with a mouse and on phones. With a mouse the
  // whole photo is a drag area; on touch only the grip handle is, so swiping
  // over photos still scrolls the page. The dragged card follows the pointer;
  // the others glide to their new places (FLIP animation).
  const [drag, setDrag] = useState<{ id: string; order: string[] } | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const dragInfo = useRef<{ id: string; grab: { x: number; y: number }; pointer: { x: number; y: number }; rects: Map<string, DOMRect> } | null>(null);

  const cards = () => [...(listRef.current?.querySelectorAll<HTMLElement>("[data-photo-id]") ?? [])];

  /** Keeps the dragged card under the pointer, wherever its slot currently is. */
  function placeDragged() {
    const info = dragInfo.current;
    const ul = listRef.current;
    const el = cards().find((c) => c.dataset.photoId === info?.id);
    if (!info || !ul || !el) return;
    const box = ul.getBoundingClientRect();
    const x = info.pointer.x - info.grab.x - (box.left + el.offsetLeft);
    const y = info.pointer.y - info.grab.y - (box.top + el.offsetTop);
    el.style.transition = "none";
    el.style.transform = `translate(${x}px, ${y}px) scale(1.04)`;
  }

  // After each reorder: slide the other cards from where they were to their new slots.
  useLayoutEffect(() => {
    const info = dragInfo.current;
    if (!drag || !info) return;
    for (const el of cards()) {
      const id = el.dataset.photoId!;
      const prev = info.rects.get(id);
      if (id === drag.id || !prev) continue;
      el.style.transition = "none";
      el.style.transform = "";
      const now = el.getBoundingClientRect();
      const dx = prev.left - now.left;
      const dy = prev.top - now.top;
      if (!dx && !dy) continue;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      void el.offsetWidth; // apply the start position before animating
      el.style.transition = "transform 280ms cubic-bezier(.2,.8,.2,1)";
      el.style.transform = "";
    }
    info.rects = new Map();
    placeDragged();
  }, [drag]);

  // While a photo is being dragged on a phone, stop the page from scrolling.
  useEffect(() => {
    const block = (ev: TouchEvent) => {
      if (dragInfo.current) ev.preventDefault();
    };
    window.addEventListener("touchmove", block, { passive: false });
    return () => window.removeEventListener("touchmove", block);
  }, []);

  /** Mouse: drag at once. Touch: press and hold (a quick swipe still scrolls). */
  function onPhotoPointerDown(e: React.PointerEvent<HTMLElement>, id: string) {
    if (e.button !== 0 || uploading || dragInfo.current) return;
    const card = (e.currentTarget as HTMLElement).closest<HTMLElement>("[data-photo-id]");
    if (!card) return;
    if (e.pointerType === "mouse") {
      e.preventDefault();
      beginDrag(card, id, e.clientX, e.clientY);
      return;
    }

    const start = { x: e.clientX, y: e.clientY };
    let last = start;
    const timer = window.setTimeout(() => {
      stop();
      navigator.vibrate?.(25);
      beginDrag(card, id, last.x, last.y);
    }, LONG_PRESS_MS);
    const onMove = (ev: PointerEvent) => {
      last = { x: ev.clientX, y: ev.clientY };
      if (Math.hypot(last.x - start.x, last.y - start.y) > 10) stop(); // it's a scroll
    };
    const stop = () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  function beginDrag(card: HTMLElement, id: string, x: number, y: number) {
    const rect = card.getBoundingClientRect();
    const startOrder = shown.map((p) => p.id);
    let order = startOrder;
    let frame = 0;
    dragInfo.current = { id, grab: { x: x - rect.left, y: y - rect.top }, pointer: { x, y }, rects: new Map() };
    document.body.style.userSelect = "none";
    setDrag({ id, order });

    const retarget = () => {
      const info = dragInfo.current;
      if (!info) return;
      placeDragged();
      // Which grid slot is the pointer over? Slots are measured by layout
      // (offsetLeft/Top ignore the slide animations), so cards that are still
      // gliding can't make the order flicker back and forth.
      const ul = listRef.current;
      if (!ul) return;
      const box = ul.getBoundingClientRect();
      const slot = cards().findIndex((el) => {
        const left = box.left + el.offsetLeft;
        const top = box.top + el.offsetTop;
        return info.pointer.x >= left && info.pointer.x <= left + el.offsetWidth && info.pointer.y >= top && info.pointer.y <= top + el.offsetHeight;
      });
      if (slot < 0 || slot === order.indexOf(id)) return;
      const next = order.filter((x) => x !== id);
      next.splice(slot, 0, id);
      info.rects = new Map(cards().map((c) => [c.dataset.photoId!, c.getBoundingClientRect()]));
      order = next;
      setDrag({ id, order });
    };
    // Scrolls the page while the pointer is held near the top or bottom edge.
    const autoScroll = () => {
      const info = dragInfo.current;
      if (!info) return;
      const edge = 80;
      const y = info.pointer.y;
      const dy = y < edge ? -(edge - y) / 4 : y > window.innerHeight - edge ? (y - (window.innerHeight - edge)) / 4 : 0;
      if (dy) {
        window.scrollBy(0, dy);
        retarget();
      }
      frame = requestAnimationFrame(autoScroll);
    };
    const onMove = (ev: PointerEvent) => {
      if (dragInfo.current) dragInfo.current.pointer = { x: ev.clientX, y: ev.clientY };
      retarget();
    };
    const onEnd = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      document.body.style.userSelect = "";
      // Settle the card into its slot.
      const el = cards().find((c) => c.dataset.photoId === id);
      if (el) {
        el.style.transition = "transform 220ms cubic-bezier(.2,.8,.2,1)";
        el.style.transform = "";
      }
      dragInfo.current = null;
      setDrag(null);
      if (order.join() !== startOrder.join()) saveViewOrder(order);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    frame = requestAnimationFrame(autoScroll);
  }

  /** Applies a new order of the photos in the current view, keeping other photos where they are. */
  function saveViewOrder(viewOrder: string[]) {
    const byId = new Map(items.map((p) => [p.id, p]));
    const inView = new Set(viewOrder);
    const slots = items.flatMap((p, i) => (inView.has(p.id) ? [i] : []));
    const next = [...items];
    slots.forEach((slot, k) => (next[slot] = byId.get(viewOrder[k])!));
    const before = items;
    setItems(next);
    run(() => reorderPhotos(next.map((p) => p.id)), before);
  }

  async function remove(photo: ManagedPhoto) {
    if (!(await confirm({ title: t("dashboard.photos.deleteTitle"), message: t("dashboard.photos.deleteMessage"), confirmLabel: t("dashboard.delete") }))) return;
    const before = items;
    setItems(items.filter((p) => p.id !== photo.id));
    run(() => deletePhoto(photo.id), before);
  }

  return (
    <div>
      <div>
        <p className="text-sm text-cocoa-soft">{t("dashboard.photos.intro")}</p>
      </div>

      {/* Upload */}
      <div
        className={`dash-card mt-6 border-2 border-dashed p-5 transition-colors sm:p-6 ${dragging ? "border-gold-deep bg-gold-light/30" : "border-line/30"}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!uploading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!uploading) void upload([...e.dataTransfer.files]);
        }}
      >
        <div className="flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="text-sm font-medium">{t("dashboard.photos.addTo")}</span>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as GalleryCategoryId)}
              disabled={uploading}
              className="dash-input dash-select mt-1 w-48"
            >
              {galleryCategoryIds.map((c) => (
                <option key={c} value={c}>
                  {categoryName(c)}
                </option>
              ))}
            </select>
          </label>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            multiple
            className="sr-only"
            id="photo-upload"
            disabled={uploading}
            onChange={(e) => void upload([...(e.target.files ?? [])])}
          />
          <label htmlFor="photo-upload" className={`dash-btn dash-btn-primary cursor-pointer ${uploading ? "pointer-events-none opacity-50" : ""}`}>
            {t("dashboard.photos.choose")}
          </label>
          <p className="text-sm text-cocoa-soft">{t("dashboard.photos.dropHint")}</p>
        </div>

        {progress && (
          <div className="mt-4" role="status" aria-live="polite">
            <div className="flex justify-between text-sm">
              <span>{t("dashboard.photos.uploading")}</span>
              <span>{t("dashboard.photos.progress", { done: progress.done, total: progress.total })}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-beige/60">
              <div className="h-full rounded-full bg-gold-deep transition-[width]" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
            </div>
          </div>
        )}
        {message && (
          <p role="status" className={`mt-4 rounded-xl px-3 py-2 text-sm ${message.tone === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>
            {message.text}
          </p>
        )}
      </div>

      {/* Filter */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(["all", ...galleryCategoryIds] as Filter[]).map((f) => {
          const count = f === "all" ? items.length : items.filter((p) => p.category === f).length;
          return (
            <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={`dash-btn ${filter === f ? "dash-btn-primary" : "dash-btn-outline"}`}>
              {f === "all" ? t("dashboard.all") : categoryName(f)} <span className="opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {items.length === 0 ? (
        <div className="dash-card mt-4 p-10 text-center text-cocoa-soft">
          {t("dashboard.photos.empty")}
        </div>
      ) : shown.length === 0 ? (
        <div className="dash-card mt-4 p-8 text-center text-cocoa-soft">{t("dashboard.photos.emptyCategory", { category: categoryName(filter as GalleryCategoryId) })}</div>
      ) : (
        <ul ref={listRef} className="relative mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-busy={pending}>
          {(drag ? drag.order.map((id) => shown.find((p) => p.id === id)!) : shown).map((p, i, list) => (
            <li
              key={p.id}
              data-photo-id={p.id}
              className={`dash-card overflow-hidden transition-shadow duration-200 ${
                drag?.id === p.id ? "relative z-20 shadow-[0_24px_50px_-18px_rgba(74,46,34,.65)] ring-2 ring-gold-deep" : ""
              }`}
            >
              <div
                className={`relative aspect-[4/3] select-none bg-cream [-webkit-touch-callout:none] ${drag ? "cursor-grabbing" : "cursor-grab"}`}
                onPointerDown={(e) => onPhotoPointerDown(e, p.id)}
                onContextMenu={(e) => e.preventDefault()}
                title={t("dashboard.photos.dragTitle")}
              >
                <img
                  src={p.url}
                  alt={p.alt || t("dashboard.photos.photoAlt", { category: categoryName(p.category) })}
                  loading="lazy"
                  draggable={false}
                  className={`pointer-events-none h-full w-full object-cover ${p.published ? "" : "opacity-40 grayscale"}`}
                  style={{ objectPosition: `${p.focusX}% ${p.focusY}%` }}
                />
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setAdjusting(p)}
                  className="absolute right-2 top-2 rounded-full bg-ivory/90 px-3 py-1.5 text-xs font-medium text-cocoa shadow hover:bg-ivory"
                >
                  {t("dashboard.adjust")}
                </button>
                {!p.published && <span className="absolute left-2 top-2 rounded-full bg-cocoa/85 px-2 py-0.5 text-xs text-ivory">{t("dashboard.photos.hidden")}</span>}
              </div>
              <div className="space-y-2 p-2.5">
                <select
                  value={p.category}
                  onChange={(e) => change(p.id, { category: e.target.value as GalleryCategoryId })}
                  aria-label={t("dashboard.photos.category")}
                  className="dash-input dash-select py-1.5 text-sm"
                >
                  {galleryCategoryIds.map((c) => (
                    <option key={c} value={c}>
                      {categoryName(c)}
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex">
                    <button type="button" onClick={() => move(p.id, -1)} disabled={i === 0} aria-label={t("dashboard.photos.moveEarlier")} className="dash-btn dash-btn-ghost px-2.5">
                      ←
                    </button>
                    <button type="button" onClick={() => move(p.id, 1)} disabled={i === list.length - 1} aria-label={t("dashboard.photos.moveLater")} className="dash-btn dash-btn-ghost px-2.5">
                      →
                    </button>
                  </div>
                  <button type="button" onClick={() => change(p.id, { published: !p.published })} className="dash-btn dash-btn-ghost px-2.5 text-xs">
                    {p.published ? t("dashboard.photos.hide") : t("dashboard.photos.show")}
                  </button>
                  <button type="button" onClick={() => remove(p)} className="dash-btn px-2.5 text-xs text-red-800 hover:bg-red-50">
                    {t("dashboard.delete")}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {adjusting && (
        <PositionEditor
          url={adjusting.url}
          alt={adjusting.alt}
          initial={{ x: adjusting.focusX, y: adjusting.focusY }}
          onCancel={() => setAdjusting(null)}
          onSave={({ x, y }) => {
            change(adjusting.id, { focusX: x, focusY: y });
            setAdjusting(null);
          }}
        />
      )}
      {confirmDialog}
    </div>
  );
}
