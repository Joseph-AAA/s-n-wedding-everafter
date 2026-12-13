import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "solid" | "outline";

interface GoldButtonProps {
  href?: string;
  onClick?: () => void;
  external?: boolean;
  variant?: Variant;
  size?: "sm" | "md";
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}

const styles: Record<Variant, string> = {
  solid:
    "text-ivory border border-gold-light/70 bg-[linear-gradient(180deg,#c39158_0%,#a5733d_55%,#8d5f2f_100%)] shadow-[0_6px_18px_rgba(140,90,40,.35),inset_0_1px_0_rgba(255,240,210,.55)] hover:shadow-[0_8px_26px_rgba(200,140,70,.5),inset_0_1px_0_rgba(255,240,210,.7)]",
  outline:
    "text-cocoa border border-gold/80 bg-white/70 shadow-[0_3px_12px_rgba(169,124,60,.14)] hover:bg-white hover:shadow-[0_6px_18px_rgba(169,124,60,.25)]",
};

/** Premium pill button with a passing light sheen on hover. */
export function GoldButton({ href, onClick, external, variant = "solid", size = "md", children, className = "", ariaLabel }: GoldButtonProps) {
  const cls = `group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-display font-semibold tracking-wide transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 ${
    size === "sm" ? "h-9 px-5 text-[15px]" : "h-11 px-7 text-[17px]"
  } ${styles[variant]} ${className}`;
  const inner = (
    <>
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]" />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </>
  );
  if (href && external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={ariaLabel}>
        {inner}
      </a>
    );
  if (href)
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={cls} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}
