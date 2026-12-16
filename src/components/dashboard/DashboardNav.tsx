"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard/guests", label: "Guests" },
  { href: "/dashboard/photos", label: "Photos" },
];

export function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
      {links.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${active ? "bg-cocoa text-ivory" : "text-cocoa-soft hover:bg-gold-light/40"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
