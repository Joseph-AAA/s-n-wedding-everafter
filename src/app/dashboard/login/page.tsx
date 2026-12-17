import { redirect } from "next/navigation";
import { dashboardConfigured, getMember } from "@/lib/dashboard/auth";
import { AuthCard } from "@/components/dashboard/AuthCard";
import { LoginForm } from "@/components/dashboard/LoginForm";
import { SetupNotice } from "@/components/dashboard/SetupNotice";

export default async function LoginPage() {
  if (await getMember()) redirect("/dashboard/guests");

  return <AuthCard title="dashboard.title">{dashboardConfigured() ? <LoginForm /> : <SetupNotice />}</AuthCard>;
}
