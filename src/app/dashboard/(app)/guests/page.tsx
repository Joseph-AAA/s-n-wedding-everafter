import { requireMember } from "@/lib/dashboard/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { GuestList } from "@/components/dashboard/GuestList";
import type { RsvpRecord } from "@/types/rsvp";

export default async function GuestsPage() {
  const member = await requireMember();
  const { data, error } = await createAdminClient()
    .from("rsvps")
    .select("*")
    .eq("wedding_id", member.siteId)
    .order("created_at", { ascending: false });

  if (error) {
    return <p className="dash-card p-6 text-red-800">Could not load the guest list. Please refresh the page.</p>;
  }
  return <GuestList responses={(data ?? []) as RsvpRecord[]} />;
}
