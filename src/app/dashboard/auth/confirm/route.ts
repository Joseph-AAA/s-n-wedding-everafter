import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Where the password-reset email links to. The Supabase "Reset Password"
 * template sends `token_hash` and `type=recovery` here (see
 * supabase/email-templates/reset-password.html). Verifying the token signs the
 * person in for this browser, so the link works on any device, not only the
 * one that asked for it. Then they choose a new password.
 */
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;

  if (tokenHash && type === "recovery") {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) redirect("/dashboard/reset-password");
  }
  redirect("/dashboard/forgot?error=expired");
}
