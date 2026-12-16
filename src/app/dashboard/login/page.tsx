import { redirect } from "next/navigation";
import { coupleShortNames, wedding } from "@/data/wedding";
import { dashboardConfigured, getMember } from "@/lib/dashboard/auth";
import { LoginForm } from "@/components/dashboard/LoginForm";
import { SetupNotice } from "@/components/dashboard/SetupNotice";

export default async function LoginPage() {
  if (await getMember()) redirect("/dashboard/guests");

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-3xl border border-line/30 bg-ivory/90 p-7 shadow-[0_24px_60px_-28px_rgba(74,46,34,.45)] sm:p-9">
        <p className="text-center font-display text-sm uppercase tracking-[0.2em] text-gold-deep">{wedding.studio.name}</p>
        <h1 className="mt-2 text-center font-display text-3xl font-semibold">Couple Dashboard</h1>
        <p className="mt-1 text-center text-sm text-cocoa-soft">{coupleShortNames}</p>
        <div className="mt-7">{dashboardConfigured() ? <LoginForm /> : <SetupNotice />}</div>
      </div>
    </main>
  );
}
