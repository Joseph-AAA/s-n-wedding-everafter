import { requireMember } from "@/lib/dashboard/auth";
import { coupleShortNames, wedding } from "@/data/wedding";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { signOut } from "../actions";

/** Signed-in area: everything below checks access before rendering. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/25 bg-ivory/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="font-display text-xs uppercase tracking-[0.18em] text-gold-deep">{wedding.studio.name}</p>
            <p className="truncate font-display text-lg font-semibold leading-tight">{coupleShortNames}</p>
          </div>
          <DashboardNav />
          <div className="ml-auto flex items-center gap-2 text-sm">
            <a href="/" target="_blank" rel="noopener" className="dash-btn dash-btn-ghost">
              View site ↗
            </a>
            <form action={signOut}>
              <button type="submit" className="dash-btn dash-btn-ghost" title={member.email}>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </>
  );
}
