import { cache } from "react";
import { redirect } from "next/navigation";
import { wedding } from "@/data/wedding";
import { createAdminClient, hasAdminAccess } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";

/** The wedding this deployment serves. Becomes a per-request lookup when one app hosts many couples. */
export const DASHBOARD_SITE_ID = wedding.rsvp.weddingId;

export type MemberRole = "couple" | "admin";

export interface Member {
  userId: string;
  email: string;
  siteId: string;
  role: MemberRole;
}

/** True when the dashboard can run (all three Supabase settings present). */
export const dashboardConfigured = () => isSupabaseConfigured && hasAdminAccess();

/**
 * The signed-in user, if they are listed in `site_members` for this wedding.
 *
 * getClaims() verifies the login token's signature with the project's public
 * signing key (fetched once and cached), so it is secure without a round trip
 * to the auth server. cache() makes the layout, page and actions of one
 * request share a single check.
 */
export const getMember = cache(async (): Promise<Member | null> => {
  if (!dashboardConfigured()) return null;
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = error ? null : data?.claims;
  const email = typeof claims?.email === "string" ? claims.email.toLowerCase() : null;
  if (!claims?.sub || !email) return null;

  const { data: row } = await createAdminClient()
    .from("site_members")
    .select("role")
    .eq("site_id", DASHBOARD_SITE_ID)
    .eq("email", email)
    .maybeSingle();
  if (!row) return null;
  return { userId: claims.sub, email, siteId: DASHBOARD_SITE_ID, role: row.role as MemberRole };
});

/** Call first in every dashboard page and Server Action. Sends anyone else to the login page. */
export async function requireMember(): Promise<Member> {
  const member = await getMember();
  if (!member) redirect("/dashboard/login");
  return member;
}
