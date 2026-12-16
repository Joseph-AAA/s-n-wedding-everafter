"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard/guests", label: "Guests" },
  { href: "/dashboard/photos", label: "Photos" },
  { href: "/dashboard/theme", label: "Theme" },
];

export function DashboardNav() {
  const pathname = usePathname();
  // Highlight the tapped tab at once, before its page has loaded.
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => setPending(null), [pathname]);
  const current = pending ?? pathname;

  return (
    <nav aria-label="Dashboard" className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
      {links.map(({ href, label }) => {
        const active = current === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => href !== pathname && setPending(href)}
            aria-current={pathname === href ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${active ? "bg-cocoa text-ivory" : "text-cocoa-soft hover:bg-gold-light/40"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
