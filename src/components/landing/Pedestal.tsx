/** Round marble pedestal with a polished gold rim. */
export function Pedestal({ className = "" }: { className?: string }) {
  const marble = `
    radial-gradient(ellipse 40% 30% at 30% 40%, rgba(255,255,255,.9), transparent 70%),
    radial-gradient(ellipse 30% 40% at 75% 60%, rgba(255,250,245,.7), transparent 70%),
    linear-gradient(180deg, #fbf4ee, #efe0d6)`;
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      {/* soft contact shadow */}
      <div className="absolute inset-x-[4%] -bottom-[18%] h-[50%] rounded-[50%] bg-[radial-gradient(ellipse,rgba(90,50,30,.35),transparent_70%)] blur-md" />
      {/* side band */}
      <div className="absolute inset-x-0 top-[38%] bottom-0 overflow-hidden rounded-b-[50%/60%]" style={{ background: marble }}>
        <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-60">
          <g fill="none" stroke="#a88473" strokeWidth=".9">
            <path d="M0 20c40 10 70-8 110 6s60 22 100 8 70-20 110-6 50 14 80 4" />
            <path d="M30 60c20-20 40-30 70-28M260 60c10-14 30-30 60-30" opacity=".6" />
            <path d="M150 0c10 20 30 30 60 36" opacity=".5" />
          </g>
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-[16%] bg-[linear-gradient(90deg,#9a6e30,#e9c98a,#fff0c8,#d4a65e,#8f6428)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(120,80,60,.25),transparent_25%,transparent_70%,rgba(120,80,60,.3))]" />
      </div>
      {/* top surface */}
      <div className="absolute inset-x-0 top-0 h-[76%] overflow-hidden rounded-[50%] border-b-2 border-gold-light/80" style={{ background: marble }}>
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-45">
          <g fill="none" stroke="#b8968a" strokeWidth=".8">
            <path d="M40 60c50-20 90 10 140-6s80-30 130-10 40 20 60 10" />
            <path d="M80 85c30-14 70-10 110 4M240 20c30 10 60 12 100 4" opacity=".6" />
          </g>
        </svg>
      </div>
    </div>
  );
}
