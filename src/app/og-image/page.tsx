import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brideFullName, groomFullName, wedding } from "@/data/wedding";
import { displayDate } from "@/lib/date";
import { translate } from "@/i18n/translate";
import { SceneBackdrop } from "@/components/shared/SceneBackdrop";
import { HeartDivider, Laurel } from "@/components/shared/Ornaments";
import { Logo } from "@/components/shared/Logo";
import { Blossom } from "@/components/shared/Blossoms";
import { WaxSeal } from "@/components/shared/WaxSeal";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * DEVELOPMENT-ONLY artboard for the social sharing (Open Graph) image.
 * `npm run generate:og` screenshots this page at 1200×630 and saves
 * /public/images/wedding-og.jpg. It is never served in production.
 */
export default function OgImageArtboard() {
  if (process.env.NODE_ENV === "production") notFound();
  const date = displayDate(wedding.event.date);

  return (
    <div id="og-artboard" className="relative isolate overflow-hidden" style={{ width: 1200, height: 630 }}>
      <SceneBackdrop horizon={74} arch={false} />

      {/* soft vignette to lift the lettering */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 52% 62% at 50% 46%, rgba(70,45,80,.28), rgba(70,45,80,0) 75%)" }}
      />

      {/* scattered petals */}
      {[
        [170, 120, 22, 20], [1010, 470, 18, 70], [300, 520, 16, 140], [880, 90, 14, 200], [1080, 300, 20, 30], [120, 380, 15, 100],
      ].map(([x, y, s, r], i) => (
        <div key={i} className="absolute opacity-80" style={{ left: x, top: y }}>
          <Blossom size={s} rotate={r} tone={i % 2 ? "white" : "pink"} />
        </div>
      ))}

      <div className="absolute left-7 top-6">
        <Logo tone="light" size="sm" />
      </div>

      <div className="relative z-10 flex h-full flex-col items-center justify-center pb-2 text-center text-white">
        <p className="font-display text-[19px] uppercase tracking-invite drop-shadow-[0_1px_4px_rgba(70,35,40,.6)]">
          {translate("en", "invitation.cordiallyInvited")}
        </p>
        <HeartDivider width={380} color="#fbe6c0" className="mt-2" />
        <p className="mt-1 font-script text-[64px] leading-tight drop-shadow-[0_2px_10px_rgba(90,45,40,.55)]">{translate("en", "invitation.weddingOf")}</p>

        <div className="flex items-center gap-8">
          <Laurel size={170} color="#f6dfb1" />
          <h1 className="font-display font-medium italic leading-[1.04] drop-shadow-[0_3px_12px_rgba(80,40,30,.6)]">
            <span className="block text-[66px]">{groomFullName}</span>
            <span className="my-[-0.14em] block font-script text-[74px] not-italic text-[#fff1d2] [text-shadow:0_0_18px_rgba(255,214,140,.95),0_2px_6px_rgba(90,45,40,.6)]">
              &amp;
            </span>
            <span className="block text-[66px]">{brideFullName}</span>
          </h1>
          <Laurel size={170} color="#f6dfb1" flip />
        </div>

        <div className="relative mt-5 flex items-center gap-5 rounded-full px-8 py-2" style={{ background: "radial-gradient(ellipse at center, rgba(95,60,90,.55), rgba(95,60,90,0) 72%)" }}>
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#f6dfb1]" />
          <WaxSeal size={46} className="drop-shadow-[0_0_10px_rgba(255,214,130,.9)]" />
          <p className="font-display text-[32px] font-semibold uppercase tracking-[0.36em] text-white [text-shadow:0_2px_8px_rgba(60,30,40,.75),0_0_2px_rgba(60,30,40,.5)]">
            {date.day} {date.month} {date.year}
          </p>
          <WaxSeal size={46} className="drop-shadow-[0_0_10px_rgba(255,214,130,.9)]" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#f6dfb1]" />
        </div>
      </div>
    </div>
  );
}
