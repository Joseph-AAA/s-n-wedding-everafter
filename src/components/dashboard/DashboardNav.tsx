"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/i18n/useLanguage";

const links = [
  { href: "/dashboard/guests", label: "dashboard.nav.guests" },
  { href: "/dashboard/photos", label: "dashboard.nav.photos" },
  { href: "/dashboard/theme", label: "dashboard.nav.theme" },
  { href: "/dashboard/language", label: "dashboard.nav.language" },
] as const;

export function DashboardNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  // Highlight the tapped tab at once, before its page has loaded.
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => setPending(null), [pathname]);
  const current = pending ?? pathname;

  return (
    <nav aria-label={t("dashboard.nav.label")} className="order-last -mx-1 flex w-[calc(100%+0.5rem)] gap-1 overflow-x-auto px-1 sm:order-none sm:mx-0 sm:w-auto sm:px-0">
      {links.map(({ href, label }) => {
        const active = current === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => href !== pathname && setPending(href)}
            aria-current={pathname === href ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${active ? "bg-cocoa text-ivory" : "text-cocoa-soft hover:bg-gold-light/40"}`}
          >
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}
