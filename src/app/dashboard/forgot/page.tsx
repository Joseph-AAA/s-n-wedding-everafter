import { redirect } from "next/navigation";
import { dashboardConfigured, getMember } from "@/lib/dashboard/auth";
import { AuthCard } from "@/components/dashboard/AuthCard";
import { ForgotPasswordForm } from "@/components/dashboard/ForgotPasswordForm";
import { SetupNotice } from "@/components/dashboard/SetupNotice";

/** Step 1 of a password reset: the couple asks for a reset link by email. */
export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getMember()) redirect("/dashboard/guests");
  const { error } = await searchParams;

  return (
    <AuthCard title="dashboard.reset.title">
      {dashboardConfigured() ? <ForgotPasswordForm expired={error === "expired"} /> : <SetupNotice />}
    </AuthCard>
  );
}
