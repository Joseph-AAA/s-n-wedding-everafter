import { BlossomBranch, BlossomG, LeafG } from "./Blossoms";
import { BulbString, Lantern } from "./Lantern";
import { Curtain, SilkRibbon } from "./Silk";

/**
 * The golden-hour garden scene shared by the landing page and the invitation
 * hero: dusk sky, sun glow, misty mountains, floral arch with fairy lights,
 * lanterns, marble terrace and floating silk.
 *
 * `horizon` is the % from the top where the terrace begins.
 */
export function SceneBackdrop({
  horizon = 60,
  lanterns = true,
  arch = true,
  className = "",
}: {
  horizon?: number;
  lanterns?: boolean;
  /** Show the floral arch on the right (default true). */
  arch?: boolean;
  className?: string;
}) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {/* Sky */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg,
            var(--ea-decoration,#6e5b78) 0%, var(--ea-decoration-300,#8d7189) 14%, var(--ea-decoration-200,#b48a98) 28%, var(--ea-secondary-200,#d6a3a4) 40%, var(--ea-accent-200,#edbd9f) ${horizon - 8}%, var(--ea-primary-200,#f6d2ac) ${horizon - 2}%, var(--ea-background,#f3d9c4) ${horizon}%, var(--ea-background,#f3e2d8) 100%)`,
        }}
      />
      {/* Sun glow near the horizon */}
      <div
        className="absolute rounded-full animate-glow"
        style={{
          left: "8%",
          top: `${horizon - 22}%`,
          width: "70vmax",
          height: "40vmax",
          transform: "translate(-30%, -20%)",
          background: "radial-gradient(ellipse, color-mix(in srgb,var(--ea-primary-100,#ffe9be) 95%,transparent) 0%, color-mix(in srgb,var(--ea-primary-200,#ffcd96) 50%,transparent) 25%, color-mix(in srgb,var(--ea-primary-200,#ffbe96) 0%,transparent) 60%)",
          animationDuration: "9s",
        }}
      />
      {/* Clouds */}
      <div className="absolute inset-x-0 top-[6%] h-[40%] opacity-70">
        {[
          ["8%", "10%", "38%", "10%"], ["45%", "4%", "45%", "12%"], ["20%", "30%", "50%", "9%"], ["62%", "28%", "40%", "10%"],
        ].map(([l, t, w, h], i) => (
          <div
            key={i}
            className="absolute rounded-full blur-2xl"
            style={{ left: l, top: t, width: w, height: h, background: "linear-gradient(180deg, color-mix(in srgb,var(--ea-background,#ffe2d6) 75%,transparent), color-mix(in srgb,var(--ea-secondary,#d6a0aa) 25%,transparent))" }}
          />
        ))}
      </div>

      {/* Mountains + tree line */}
      <svg className="absolute inset-x-0 w-full" style={{ top: `${horizon - 17}%`, height: "18%" }} viewBox="0 0 1200 200" preserveAspectRatio="none">
        <path d="M0 120 120 70 220 105 330 50 450 110 560 80 700 120 820 60 960 115 1080 75 1200 110V200H0Z" opacity=".55" style={{ fill: "var(--ea-secondary-600,#b897a8)" }} />
        <path d="M0 150 150 105 270 140 400 95 520 145 650 115 790 150 900 110 1030 150 1200 120V200H0Z" opacity=".55" style={{ fill: "var(--ea-decoration-300,#a18397)" }} />
        <path
          d="M0 175c20-10 30-25 45-12 10-22 25-18 32 0 12-15 25-12 34 4 14-20 30-14 38 2 15-10 25-8 34 5 12-18 28-16 36 0 18-10 30-5 40 6l20-4c14-14 28-10 36 4 16-12 30-8 40 6 12-20 30-16 38 0 14-10 28-6 36 6 15-16 30-12 40 2 16-14 32-8 40 6 14-12 30-10 38 4 16-18 34-12 42 4 12-10 26-6 34 6 14-14 30-10 40 4 16-16 32-10 40 4 12-10 28-8 36 6 16-12 30-6 40 6 14-18 30-14 40 2 14-8 26-4 34 6V200H0Z"
          opacity=".55" style={{ fill: "var(--ea-background-800,#7f6a6b)" }} />
      </svg>
      {/* Haze over horizon */}
      <div className="absolute inset-x-0" style={{ top: `${horizon - 6}%`, height: "10%", background: "linear-gradient(180deg, color-mix(in srgb,var(--ea-primary-100,#ffe2c8) 0%,transparent), color-mix(in srgb,var(--ea-background,#ffe2cd) 75%,transparent), color-mix(in srgb,var(--ea-background,#ffe2cd) 0%,transparent))" }} />

      {/* Marble terrace — dusky rose marble so white text stays legible */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          top: `${horizon}%`,
          background: `
            radial-gradient(ellipse 55% 30% at 50% 0%, color-mix(in srgb,var(--ea-background-300,#fff0e2) 95%,transparent), color-mix(in srgb,var(--ea-background-300,#fff0e2) 0%,transparent) 70%),
            radial-gradient(ellipse 26% 22% at 10% 18%, color-mix(in srgb,var(--ea-primary-200,#ffd08c) 45%,transparent), transparent 70%),
            radial-gradient(ellipse 26% 22% at 90% 18%, color-mix(in srgb,var(--ea-primary-200,#ffd08c) 45%,transparent), transparent 70%),
            linear-gradient(180deg, var(--ea-card-600,#edd3c8) 0%, var(--ea-accent-200,#ddb9b3) 28%, var(--ea-foreground-200,#c99ea3) 62%, var(--ea-secondary-600,#b48a96) 100%)`,
        }}
      >
        <svg className="absolute inset-0 h-full w-full opacity-35" preserveAspectRatio="none" viewBox="0 0 1000 400">
          <g fill="none" strokeWidth="1" style={{ stroke: "var(--ea-background,#f6e6df)" }}>
            <path d="M0 60c120 20 200 -10 330 30s250 10 380 -10 220 30 290 20" />
            <path d="M0 190c90-20 220 30 360 10s300-40 420 0 180 20 220 10" opacity=".7" />
            <path d="M80 400c40-80 140-120 260-150M920 400c-60-90-160-130-300-160" opacity=".5" />
            <path d="M500 120c40 40 120 50 200 40M200 280c60-30 120-30 200 0" opacity=".6" />
          </g>
        </svg>
        {/* glossy reflection band */}
        <div className="absolute inset-x-0 top-[8%] h-[30%] bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(255,248,242,.28),rgba(255,255,255,0))]" />
      </div>

      {/* Floral arch with draped curtains and fairy lights (right) — hidden on phones to keep the title clear */}
      {arch && (
      <div className="absolute right-[-4%] hidden w-[34%] max-w-[400px] sm:block lg:right-[0%]" style={{ top: `${horizon - 30}%`, height: "36%" }}>
        <Curtain className="absolute left-[6%] top-[6%] h-[94%] w-[34%] animate-drape" />
        <Curtain flip className="absolute right-[2%] top-[6%] h-[94%] w-[34%] animate-drape [animation-delay:-5s]" />
        {/* hanging bulb strands */}
        {[22, 36, 50, 64, 78].map((left, i) => (
          <div key={left} className="absolute" style={{ left: `${left}%`, top: `${6 + (i % 2) * 4}%` }}>
            <BulbString width={110 + (i % 3) * 30} sag={4} count={6 + (i % 3)} vertical className="origin-top-left" />
          </div>
        ))}
        <div className="absolute left-[6%] top-[3%] w-[90%]">
          <BulbString width={300} sag={18} count={14} className="h-auto w-full" />
        </div>
        {/* blossom crown */}
        <svg viewBox="0 0 300 120" className="absolute left-0 top-[-18%] w-full">
          <path d="M20 110C40 30 260 30 285 110" fill="none" strokeWidth="4" opacity=".4" style={{ stroke: "var(--ea-heading-300,#6b5a4a)" }} />
          {Array.from({ length: 16 }, (_, i) => {
            const t = i / 15;
            const x = +(20 + t * 265).toFixed(2);
            const y = +(110 - Math.sin(t * Math.PI) * 78).toFixed(2);
            return (
              <g key={i}>
                <LeafG x={x - 8} y={y + 6} size={18} rotate={i * 47} />
                <BlossomG x={x} y={y} size={30 + (i % 3) * 8} rotate={i * 33} tone={i % 3 === 0 ? "white" : i % 3 === 1 ? "pink" : "blush"} />
              </g>
            );
          })}
        </svg>
      </div>
      )}

      {/* Lanterns on the terrace */}
      {lanterns && (
        <>
          <div className="absolute left-[1%] sm:left-[4%]" style={{ top: `calc(${horizon}% - 150px)` }}>
            <Lantern height={190} className="origin-bottom scale-[.62] sm:scale-100" delay={0} />
          </div>
          <div className="absolute right-[1%] sm:right-[5%]" style={{ top: `calc(${horizon}% - 120px)` }}>
            <Lantern height={160} className="origin-bottom scale-[.62] sm:scale-100" delay={1.3} />
          </div>
        </>
      )}

      {/* Overhanging blossom branches */}
      <div className="absolute -right-10 -top-6 origin-top-right animate-sway sm:-right-4">
        <BlossomBranch width={460} className="h-auto w-[58vw] max-w-[460px]" />
      </div>
      <div className="absolute -left-16 top-[22%] origin-left animate-sway [animation-delay:-3s]">
        <BlossomBranch width={300} flip className="h-auto w-[34vw] max-w-[300px] rotate-30 opacity-95" />
      </div>

      {/* Floating silk */}
      <SilkRibbon variant="top" className="absolute left-0 top-0 h-[48%] w-[46%] animate-drape blur-[1px]" />
      <SilkRibbon variant="bottom" className="absolute bottom-0 left-0 h-[22%] w-full animate-drape blur-[1.5px] [animation-delay:-6s]" />
    </div>
  );
}
