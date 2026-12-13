import { Logo } from "@/components/shared/Logo";
import { Laurel } from "@/components/shared/Ornaments";
import { Reveal } from "@/components/shared/Reveal";

/** H. EverAfter Studio sign-off. */
export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden pb-28 pt-8 md:pb-12">
      {/* silk wave */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 animate-drape"
        style={{
          background:
            "linear-gradient(170deg, rgba(255,255,255,0) 20%, rgba(255,246,240,.9) 45%, rgba(248,224,214,.6) 60%, rgba(255,250,246,.85) 75%, rgba(255,255,255,0) 95%)",
          borderRadius: "50% 50% 0 0 / 30% 30% 0 0",
          filter: "blur(2px)",
        }}
      />
      <Reveal className="relative flex items-end justify-center gap-6 sm:gap-10">
        <Laurel size={70} className="mb-1 -rotate-[40deg]" />
        <Logo tone="dark" size="lg" showSubtitle={false} showTagline className="pt-8" />
        <Laurel size={70} flip className="mb-1 rotate-[40deg]" />
      </Reveal>
    </footer>
  );
}
