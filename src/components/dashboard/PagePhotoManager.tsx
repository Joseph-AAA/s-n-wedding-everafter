"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPhotoUploads, removePagePhoto, setPagePhoto, setPagePhotoFocus } from "@/app/dashboard/actions";
import { pageSlots, type PageSlot, type PageSlotId } from "@/lib/photos/pageSlots";
import { preparePhoto } from "@/lib/photos/prepare";
import { browserClient } from "@/lib/supabase/browser";
import { PHOTO_BUCKET } from "@/lib/supabase/env";
import { PositionEditor } from "./PositionEditor";
import { useConfirm } from "./ConfirmDialog";
import { useLanguage } from "@/i18n/useLanguage";

export interface ManagedPagePhoto {
  slot: PageSlotId;
  url: string;
  focusX: number;
  focusY: number;
}

const groups = ["main", "families", "story"] as const;

/** One card per fixed photo spot: upload / replace, adjust position, remove. */
export function PagePhotoManager({ photos }: { photos: ManagedPagePhoto[] }) {
  const [items, setItems] = useState(photos);
  useEffect(() => setItems(photos), [photos]);
  const [busy, setBusy] = useState<PageSlotId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState<{ slot: PageSlot; photo: ManagedPagePhoto } | null>(null);
  const [confirm, confirmDialog] = useConfirm();
  const [, startTransition] = useTransition();
  const { t } = useLanguage();
  const slotLabel = (slot: PageSlot) => t(`dashboard.pagePhotos.slots.${slot.id}.label`);

  const photoOf = (slot: PageSlotId) => items.find((p) => p.slot === slot);

  async function upload(slot: PageSlotId, file: File) {
    setError(null);
    setBusy(slot);
    try {
      const { blob, width, height } = await preparePhoto(file);
      const [ticket] = await createPhotoUploads(["image/jpeg"]);
      const { error: uploadError } = await browserClient().storage.from(PHOTO_BUCKET).uploadToSignedUrl(ticket.path, ticket.token, blob, { contentType: "image/jpeg" });
      if (uploadError) throw uploadError;
      await setPagePhoto(slot, ticket.path, width, height);
    } catch {
      setError(t("dashboard.pagePhotos.uploadError", { name: file.name }));
    } finally {
      setBusy(null);
    }
  }

  async function remove(slot: PageSlot) {
    if (!(await confirm({ title: t("dashboard.pagePhotos.removeTitle", { label: slotLabel(slot) }), message: t("dashboard.pagePhotos.removeMessage") }))) return;
    const before = items;
    setItems(items.filter((p) => p.slot !== slot.id));
    startTransition(async () => {
      try {
        await removePagePhoto(slot.id);
      } catch {
        setItems(before);
        setError(t("dashboard.saveError"));
      }
    });
  }

  function saveFocus(slot: PageSlotId, x: number, y: number) {
    const before = items;
    setItems(items.map((p) => (p.slot === slot ? { ...p, focusX: x, focusY: y } : p)));
    startTransition(async () => {
      try {
        await setPagePhotoFocus(slot, x, y);
      } catch {
        setItems(before);
        setError(t("dashboard.saveError"));
      }
    });
  }

  return (
    <div>
      <p className="text-sm text-cocoa-soft">{t("dashboard.pagePhotos.intro")}</p>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      {groups.map((group) => (
        <section key={group} className="mt-6">
          <h2 className="font-display text-xl font-semibold">{t(`dashboard.pagePhotos.groups.${group}`)}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {pageSlots
              .filter((s) => s.group === group)
              .map((slot) => (
                <SlotCard
                  key={slot.id}
                  slot={slot}
                  photo={photoOf(slot.id)}
                  busy={busy === slot.id}
                  disabled={busy !== null}
                  onFile={(file) => void upload(slot.id, file)}
                  onAdjust={(photo) => setAdjusting({ slot, photo })}
                  onRemove={() => remove(slot)}
                />
              ))}
          </ul>
        </section>
      ))}

      {adjusting && (
        <PositionEditor
          url={adjusting.photo.url}
          alt={slotLabel(adjusting.slot)}
          initial={{ x: adjusting.photo.focusX, y: adjusting.photo.focusY }}
          frameRatio={adjusting.slot.shapes[0].ratio}
          previews={adjusting.slot.shapes}
          onCancel={() => setAdjusting(null)}
          onSave={({ x, y }) => {
            saveFocus(adjusting.slot.id, x, y);
            setAdjusting(null);
          }}
        />
      )}
      {confirmDialog}
    </div>
  );
}

function SlotCard({
  slot,
  photo,
  busy,
  disabled,
  onFile,
  onAdjust,
  onRemove,
}: {
  slot: PageSlot;
  photo: ManagedPagePhoto | undefined;
  busy: boolean;
  disabled: boolean;
  onFile: (file: File) => void;
  onAdjust: (photo: ManagedPagePhoto) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();
  const label = t(`dashboard.pagePhotos.slots.${slot.id}.label`);
  const round = slot.shapes[0].round;
  const ratio = slot.shapes[0].ratio;

  return (
    <li className="dash-card flex flex-col overflow-hidden">
      <div className={`relative bg-cream ${round ? "flex justify-center p-3" : ""}`}>
        <div className={`relative overflow-hidden bg-cream ${round ? "w-32 rounded-full ring-2 ring-gold/40" : "w-full"}`} style={{ aspectRatio: ratio }}>
          {photo ? (
            <img src={photo.url} alt={label} className="h-full w-full object-cover" style={{ objectPosition: `${photo.focusX}% ${photo.focusY}%` }} />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-3 text-center text-xs text-cocoa-soft">{t("dashboard.pagePhotos.noPhoto")}</div>
          )}
          {busy && <div className="absolute inset-0 flex items-center justify-center bg-ivory/80 text-sm font-medium">{t("dashboard.photos.uploading")}</div>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="font-display text-lg font-semibold leading-tight">{label}</p>
        <p className="mt-0.5 flex-1 text-xs leading-snug text-cocoa-soft">{t(`dashboard.pagePhotos.slots.${slot.id}.where`)}</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) onFile(file);
          }}
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className={`dash-btn ${photo ? "dash-btn-outline" : "dash-btn-primary"} px-3 py-1.5 text-xs`}>
            {photo ? t("dashboard.pagePhotos.replace") : t("dashboard.pagePhotos.add")}
          </button>
          {photo && (
            <>
              <button type="button" disabled={disabled} onClick={() => onAdjust(photo)} className="dash-btn dash-btn-ghost px-3 py-1.5 text-xs">
                {t("dashboard.adjust")}
              </button>
              <button type="button" disabled={disabled} onClick={onRemove} className="dash-btn px-3 py-1.5 text-xs text-red-800 hover:bg-red-50">
                {t("dashboard.remove")}
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
