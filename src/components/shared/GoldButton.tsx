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
  /** Button only: "submit" inside a form (default "button"). */
  type?: "button" | "submit";
  disabled?: boolean;
}

const styles: Record<Variant, string> = {
  solid:
    "text-ivory border border-gold-light/70 bg-[linear-gradient(180deg,var(--ea-button-300,#c39158)_0%,var(--ea-button,#a5733d)_55%,var(--ea-button-600,#8d5f2f)_100%)] shadow-[0_6px_18px_color-mix(in_srgb,var(--ea-button-600,#8c5a28)_35%,transparent),inset_0_1px_0_color-mix(in_srgb,var(--ea-background-300,#fff0d2)_55%,transparent)] hover:shadow-[0_8px_26px_color-mix(in_srgb,var(--ea-primary,#c88c46)_50%,transparent),inset_0_1px_0_color-mix(in_srgb,var(--ea-background-300,#fff0d2)_70%,transparent)]",
  outline:
    "text-cocoa border border-line/80 bg-white/70 shadow-[0_3px_12px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_14%,transparent)] hover:bg-white hover:shadow-[0_6px_18px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_25%,transparent)]",
};

/** Premium pill button with a passing light sheen on hover. */
export function GoldButton({ href, onClick, external, variant = "solid", size = "md", children, className = "", ariaLabel, type = "button", disabled }: GoldButtonProps) {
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
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${cls} disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0`}
      aria-label={ariaLabel}
    >
      {inner}
    </button>
  );
}
