"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { galleryCategories, publishedPhotos, realPhotoCount, type GalleryCategoryId, type GalleryPhoto } from "@/data/gallery";
import type { WeddingPhoto } from "@/data/wedding";
import { PhotoFrame } from "@/components/shared/PhotoFrame";
import { useGalleryPhotos } from "./GalleryPhotos";
import { Reveal } from "@/components/shared/Reveal";
import { FloralSpray } from "@/components/shared/Blossoms";
import { SectionHeading } from "@/components/invitation/SectionHeading";
import {
  ArrowRightIcon,
  CameraIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  FamilyIcon,
  GalleryIcon,
  HeartIcon,
  RingIcon,
} from "@/components/shared/Icons";
import { useT } from "@/i18n/useLanguage";

type Selected = GalleryCategoryId | "all";
type IconType = ComponentType<{ size?: number; className?: string }>;

const tabIcons: Record<Selected, IconType> = {
  all: GalleryIcon,
  "pre-wedding": HeartIcon,
  journey: FamilyIcon,
  engagement: RingIcon,
  moments: CameraIcon,
};
const cardIcons: Record<GalleryCategoryId, IconType> = {
  "pre-wedding": GalleryIcon,
  journey: FamilyIcon,
  engagement: RingIcon,
  moments: CameraIcon,
};
const tabIds: Selected[] = ["all", ...galleryCategories.map(({ id }) => id)];

/** Masonry proportions for placeholders / photos without known size. */
const fallbackRatios = [4 / 5, 4 / 3, 1, 3 / 4, 4 / 3];
/** Width ÷ height. */
const ratioOf = (p: GalleryPhoto, i: number) => (p.width && p.height ? p.width / p.height : fallbackRatios[i % fallbackRatios.length]);
const asFrame = (p: GalleryPhoto): WeddingPhoto => ({ src: p.src, alt: p.alt, placeholder: p.placeholder, position: p.position });

/**
 * Category tabs, category cards, the filtered masonry grid and the lightbox.
 * Tabs and cards drive one `selected` state, so they always agree.
 */
export function GalleryExplorer() {
  const { t } = useT();
  const labelOf = (id: Selected) => (id === "all" ? t("gallery.allPhotos") : t(`gallery.categories.${id}.label`));
  const [selected, setSelected] = useState<Selected>("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const allPhotos = useGalleryPhotos();
  const photos = useMemo(() => publishedPhotos(allPhotos, selected), [allPhotos, selected]);
  const gridRef = useRef<HTMLElement>(null);

  const pickFromCard = useCallback((id: GalleryCategoryId) => {
    setSelected(id);
    const el = gridRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = el.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, []);

  const selectedLabel = labelOf(selected);

  return (
    <>
      {/* Category tabs */}
      <div className="relative z-10 -mt-8 px-4 sm:px-6">
        <div
          role="group"
          aria-label={t("gallery.tabsLabel")}
          className="no-scrollbar mx-auto flex max-w-5xl gap-2.5 overflow-x-auto px-1 py-3 sm:flex-wrap sm:justify-center sm:gap-3 sm:overflow-visible"
        >
          {tabIds.map((id) => {
            const label = labelOf(id);
            const Icon = tabIcons[id];
            const active = selected === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelected(id)}
                aria-pressed={active}
                aria-controls="gallery-grid"
                className={`relative flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 font-display text-[16px] font-semibold transition-colors sm:text-[17px] ${
                  active ? "text-ivory" : "border border-line/50 bg-white/75 text-cocoa shadow-[0_3px_12px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_14%,transparent)] hover:bg-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gallery-tab"
                    className="absolute inset-0 rounded-full border border-gold-light/70 bg-[linear-gradient(180deg,var(--ea-primary,#c39158)_0%,var(--ea-primary-700,#a5733d)_55%,var(--ea-primary-700,#8d5f2f)_100%)] shadow-[0_6px_18px_color-mix(in_srgb,var(--ea-primary-700,#8c5a28)_35%,transparent),inset_0_1px_0_color-mix(in_srgb,var(--ea-background-300,#fff0d2)_55%,transparent)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon size={20} className="relative" />
                <span className="relative whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category cards */}
      <section aria-label={t("gallery.cardsLabel")} className="relative px-4 pt-8 sm:px-6">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
          {galleryCategories.map((c, i) => (
            <Reveal key={c.id} delay={(i % 2) * 0.1}>
              <CategoryCard category={c} active={selected === c.id} onPick={pickFromCard} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Photo grid */}
      <section ref={gridRef} id="gallery-grid" aria-labelledby="gallery-grid-heading" className="relative px-4 pt-16 sm:px-6">
        <SectionHeading id="gallery-grid-heading">{selectedLabel}</SectionHeading>
        <p className="mt-2 text-center font-display text-[16px] text-cocoa-soft" aria-live="polite">
          {photos.length ? t("gallery.photoCount", { count: photos.length }) : t("gallery.noPhotos")}
          {photos.some((p) => !p.src) && t("gallery.placeholdersNote")}
        </p>

        <div className="mx-auto mt-8 max-w-6xl">
          <AnimatePresence mode="wait">
            <motion.div key={selected} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }}>
              {photos.length ? (
                <ul className="columns-2 gap-3 sm:gap-5 md:columns-3">
                  {photos.map((p, i) => (
                    <li key={p.id} className="mb-3 break-inside-avoid sm:mb-5">
                      <button
                        type="button"
                        onClick={() => setOpenIndex(i)}
                        aria-label={t("gallery.openPhoto", { n: i + 1, total: photos.length, alt: p.alt })}
                        className="group block w-full overflow-hidden rounded-2xl border-[3px] border-white bg-white text-left shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_-10px_color-mix(in_srgb,var(--ea-foreground,#785032)_45%,transparent)] active:scale-[.98]"
                      >
                        <PhotoFrame
                          photo={asFrame(p)}
                          sizes="(max-width: 768px) 50vw, 33vw"
                          className="w-full rounded-[13px] transition-transform duration-500 group-hover:scale-[1.03]"
                          style={{ aspectRatio: ratioOf(p, i) }}
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState label={selectedLabel} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <Lightbox photos={photos} index={openIndex} onIndex={setOpenIndex} />
    </>
  );
}

function CategoryCard({ category, active, onPick }: { category: (typeof galleryCategories)[number]; active: boolean; onPick: (id: GalleryCategoryId) => void }) {
  const { t } = useT();
  const label = t(`gallery.categories.${category.id}.label`);
  const Icon = cardIcons[category.id];
  const allPhotos = useGalleryPhotos();
  const photos = publishedPhotos(allPhotos, category.id);
  const cover = photos[0];
  const count = realPhotoCount(allPhotos, category.id);
  const empty = photos.length === 0;

  return (
    <button
      type="button"
      onClick={() => onPick(category.id)}
      aria-pressed={active}
      aria-controls="gallery-grid"
      aria-label={t("gallery.showCategory", { category: label })}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[22px] border bg-[linear-gradient(160deg,rgba(255,252,247,.92),color-mix(in_srgb,var(--ea-background-200,#fcf0e8)_78%,transparent))] p-2.5 text-left shadow-[0_14px_36px_-16px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_color-mix(in_srgb,var(--ea-foreground,#785032)_45%,transparent)] ${
        active ? "border-line ring-2 ring-gold/40" : "border-line/40"
      }`}
    >
      {cover ? (
        <PhotoFrame photo={asFrame(cover)} priority sizes="(max-width: 768px) 100vw, 50vw" className="aspect-[2/1] w-full rounded-[16px]" />
      ) : (
        <div className="relative flex aspect-[2/1] w-full items-center justify-center rounded-[16px] bg-[linear-gradient(160deg,#fbf3ee,var(--ea-background,#f3e3dc))]" aria-hidden="true">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border border-line/40 bg-white/80 text-gold-deep shadow-[0_6px_18px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_18%,transparent)]">
            <Icon size={40} />
          </span>
          <FloralSpray width={140} className="absolute bottom-2 left-4 h-auto w-[110px] opacity-90" />
          <FloralSpray width={140} flip className="absolute bottom-2 right-4 h-auto w-[110px] opacity-90" />
        </div>
      )}
      <div className="flex flex-1 items-start gap-4 px-3 pb-3 pt-4 sm:px-5">
        <Icon size={34} className="mt-1 shrink-0 text-gold-deep" />
        <div className="min-w-0">
          <h3 className="font-display text-[26px] font-semibold leading-tight text-cocoa">{label}</h3>
          {empty && <p className="font-display text-[19px] text-cocoa">{t("gallery.photosComingSoon")}</p>}
          <p className="mt-1 font-display text-[17px] leading-snug text-cocoa-soft">{t(`gallery.categories.${category.id}.description`)}</p>
          {!empty && (
            <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-line/70 bg-white/80 px-4 py-1 font-display text-[16px] font-semibold text-cocoa transition-colors group-hover:bg-white">
              {count ? t("gallery.cardCount", { count }) : t("gallery.viewPreview")} <ArrowRightIcon size={15} />
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

function EmptyState({ label }: { label: string }) {
  const { t } = useT();
  return (
    <div className="mx-auto max-w-md rounded-[22px] border border-line/40 bg-white/60 px-6 py-10 text-center shadow-[0_14px_36px_-16px_color-mix(in_srgb,var(--ea-foreground,#785032)_30%,transparent)]">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-line/40 bg-white/80 text-gold-deep">
        <CameraIcon size={28} />
      </span>
      <p className="mt-4 font-script text-[34px] leading-none text-cocoa">{t("gallery.photosComingSoon")}</p>
      <p className="mt-2 font-display text-[17px] text-cocoa-soft">{t("gallery.emptyText", { category: label })}</p>
    </div>
  );
}

/* ── Lightbox ───────────────────────────────────────────────────────────── */

function Lightbox({ photos, index, onIndex }: { photos: GalleryPhoto[]; index: number | null; onIndex: (i: number | null) => void }) {
  const reduce = useReducedMotion();
  const { t } = useT();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const [dir, setDir] = useState(0);
  const open = index !== null && photos.length > 0;
  const total = photos.length;

  const go = useCallback(
    (step: 1 | -1) => {
      if (index === null) return;
      setDir(step);
      onIndex((index + step + total) % total);
    },
    [index, onIndex, total],
  );
  const close = useCallback(() => onIndex(null), [onIndex]);

  // Focus management + scroll lock while open.
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      returnFocus.current?.focus();
    };
  }, [open]);

  // Keyboard: Esc closes, arrows navigate, Tab stays inside the dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        const f = dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!f?.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, go]);

  const photo = open ? photos[index] : null;
  const btn =
    "flex h-11 w-11 items-center justify-center rounded-full border border-line/60 bg-white/85 text-cocoa shadow-[0_4px_14px_rgba(0,0,0,.2)] transition hover:bg-white";

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("gallery.photoOf", { n: index! + 1, total })}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--ea-heading-700,#2e1f22)]/85 p-4 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && close()}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null || total < 2) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          }}
        >
          <button ref={closeRef} type="button" onClick={close} aria-label={t("common.close")} className={`${btn} absolute right-4 top-4`}>
            <CloseIcon size={22} />
          </button>

          <AnimatePresence mode="wait" custom={dir}>
            <motion.figure
              key={photo.id}
              initial={{ opacity: 0, x: reduce ? 0 : dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduce ? 0 : dir * -40 }}
              transition={{ duration: 0.25 }}
              className="relative w-full max-w-4xl"
            >
              <div
                className="relative mx-auto overflow-hidden rounded-xl bg-white/5"
                style={{ aspectRatio: ratioOf(photo, index!), width: `min(100%, calc(76vh * ${ratioOf(photo, index!)}))` }}
              >
                {photo.src ? (
                  <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
                ) : (
                  <PhotoFrame photo={asFrame(photo)} className="h-full w-full" />
                )}
              </div>
              <figcaption className="mt-3 text-center font-display text-[16px] text-ivory/90">
                <span className="sr-only">{photo.alt}. </span>
                {index! + 1} / {total}
              </figcaption>
            </motion.figure>
          </AnimatePresence>

          {total > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label={t("gallery.previousPhoto")} className={`${btn} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}>
                <ChevronLeftIcon size={22} />
              </button>
              <button type="button" onClick={() => go(1)} aria-label={t("gallery.nextPhoto")} className={`${btn} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}>
                <ChevronRightIcon size={22} />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
