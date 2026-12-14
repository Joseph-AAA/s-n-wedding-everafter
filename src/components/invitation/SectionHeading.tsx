import { Reveal } from "@/components/shared/Reveal";

/** Script heading flanked by fine gold rules with heart/diamond ends. */
export function SectionHeading({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <Reveal className={`flex items-center justify-center gap-3 sm:gap-5 ${className}`}>
      <Rule />
      <h2 id={id} className="shrink-0 font-script text-[38px] leading-none text-cocoa sm:text-[46px]">
        {children}
      </h2>
      <Rule flip />
    </Reveal>
  );
}

function Rule({ flip = false }: { flip?: boolean }) {
  return (
    <svg width="150" height="14" viewBox="0 0 150 14" className="w-[60px] shrink sm:w-[150px]" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden="true">
      <defs>
        <linearGradient id="rule-fade" x1="0" x2="1">
          <stop offset="0" stopOpacity="0" style={{ stopColor: "var(--ea-primary,#c9a063)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-primary,#c9a063)" }} />
        </linearGradient>
      </defs>
      <path d="M0 7H128" stroke="url(#rule-fade)" strokeWidth="1" />
      <path d="M128 7c3-4 7-4 9 0-2 4-6 4-9 0Z" fill="none" strokeWidth="1" style={{ stroke: "var(--ea-primary,#c9a063)" }} />
      <circle cx="144" cy="7" r="2" style={{ fill: "var(--ea-primary,#c9a063)" }} />
    </svg>
  );
}
