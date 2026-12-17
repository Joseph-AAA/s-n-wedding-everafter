import { redirect } from "next/navigation";
import { dashboardConfigured } from "@/lib/dashboard/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { AuthCard } from "@/components/dashboard/AuthCard";
import { NewPasswordForm } from "@/components/dashboard/NewPasswordForm";

/** Step 2 of a password reset: reached from the email link (via /dashboard/auth/confirm), which signed the person in. */
export default async function ResetPasswordPage() {
  if (!dashboardConfigured()) redirect("/dashboard/login");
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/dashboard/forgot?error=expired");

  return (
    <AuthCard title="dashboard.reset.newTitle">
      <NewPasswordForm />
    </AuthCard>
  );
}
