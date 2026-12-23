"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { wedding } from "@/data/wedding";
import { Reveal } from "@/components/shared/Reveal";
import { CloseIcon, ZoomIcon } from "@/components/shared/Icons";
import { SectionHeading } from "./SectionHeading";
import { useT } from "@/i18n/useLanguage";

const { image, colours } = wedding.dressCode;

/**
 * Wedding Dress Code — the couple's colour palette image, the four colour
 * names and a lightbox to view the image larger. The section chrome uses the
 * site theme's tokens; the palette itself comes from `wedding.dressCode`, so it
 * is unaffected by a change of site theme.
 */
export function DressCode() {
  const [open, setOpen] = useState(false);
  const { t } = useT();

  return (
    <section id="dress-code" aria-labelledby="dress-code-heading" className="relative mt-14 scroll-mt-24 px-4">
      <SectionHeading id="dress-code-heading">{t("dressCode.title")}</SectionHeading>
      <Reveal delay={0.05}>
        <p className="mx-auto mt-4 max-w-xl text-center font-display text-[19px] leading-relaxed text-cocoa">{t("dressCode.message")}</p>
      </Reveal>

      {/* A tall (portrait) card stays card-sized on wide screens; a wide picture uses the full width. */}
      <Reveal delay={0.1} className={`mx-auto mt-7 ${image.height > image.width ? "max-w-md" : "max-w-4xl"}`}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label={t("dressCode.viewLargerLabel")}
          className="group relative block w-full overflow-hidden rounded-2xl border border-line/40 bg-ivory p-1.5 shadow-[0_10px_30px_color-mix(in_srgb,var(--ea-foreground,#785032)_16%,transparent)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_color-mix(in_srgb,var(--ea-foreground,#785032)_24%,transparent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:p-2.5"
        >
          <Image
            src={image.src}
            alt={t("dressCode.imageAlt")}
            width={image.width}
            height={image.height}
            sizes={image.height > image.width ? "(max-width: 448px) 100vw, 448px" : "(max-width: 896px) 100vw, 896px"}
            className="h-auto w-full rounded-xl"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-line/50 bg-white/85 px-3 py-1 font-display text-[14px] font-semibold text-cocoa shadow-[0_3px_10px_color-mix(in_srgb,var(--ea-foreground,#785032)_18%,transparent)] transition group-hover:bg-white sm:bottom-5 sm:right-5">
            <ZoomIcon size={16} /> {t("dressCode.viewLarger")}
          </span>
        </button>
      </Reveal>

      <Reveal delay={0.15}>
        <ul aria-label={t("dressCode.coloursLabel")} className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
          {colours.map(({ id, swatch }) => (
            <li key={id} className="flex items-center justify-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-7 w-7 shrink-0 rounded-full border-2 border-white shadow-[0_0_0_1px_color-mix(in_srgb,var(--ea-primary,#c9a063)_55%,transparent),0_3px_8px_color-mix(in_srgb,var(--ea-foreground,#785032)_18%,transparent)]"
                style={{ background: swatch }}
              />
              <span className="font-display text-[15px] font-semibold uppercase tracking-[0.12em] text-cocoa sm:text-[16px]">{t(`dressCode.colours.${id}`)}</span>
            </li>
          ))}
        </ul>
      </Reveal>

      <DressCodeLightbox open={open} onClose={() => setOpen(false)} />
    </section>
  );
}

function DressCodeLightbox({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => onClose(), [onClose]);
  const { t } = useT();

  // Focus the close button, lock page scroll, and restore focus afterwards.
  useEffect(() => {
    if (!open) return;
    const returnFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "Tab") {
        e.preventDefault(); // the close button is the only control
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      returnFocus?.focus();
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t("dressCode.title")}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--ea-heading-700,#2e1f22)]/85 p-3 backdrop-blur-sm sm:p-6"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label={t("common.close")}
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-line/60 bg-white/85 text-cocoa shadow-[0_4px_14px_rgba(0,0,0,.2)] transition hover:bg-white"
          >
            <CloseIcon size={22} />
          </button>
          <motion.figure
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-6xl"
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            <Image
              src={image.src}
              alt={t("dressCode.imageAlt")}
              width={image.width}
              height={image.height}
              sizes="100vw"
              className="mx-auto h-auto rounded-xl bg-ivory"
              // As large as the screen allows, keeping the image's proportions.
              style={{ width: `min(100%, calc(80vh * ${image.width / image.height}))` }}
            />
            <figcaption className="mt-3 text-center font-display text-[16px] text-ivory/90">
              {colours.map((c) => t(`dressCode.colours.${c.id}`)).join(" · ")}
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
