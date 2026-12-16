"use server";

import { wedding } from "@/data/wedding";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DuplicateCheckResult, RsvpRecord, RsvpSubmission } from "@/types/rsvp";
import { isValidPhone, normalisePhone, toSubmission, validateRsvp } from "./validation";

/*
 * Public RSVP endpoints, called by the RSVP form. Anyone can reach a Server
 * Action by POST, so everything is checked again here — the form's own
 * checks are only for the guest's convenience.
 */

const RECORD_COLUMNS =
  "id, wedding_id, guest_name, phone_number, attendance_status, attendee_count, accompanying_guests, additional_message, created_at, updated_at";

/** Only this site's wedding is accepted (one deployment = one wedding for now). */
function assertWedding(weddingId: string) {
  if (weddingId !== wedding.rsvp.weddingId) throw new Error("Unknown wedding");
}

export async function checkRsvpDuplicate(weddingId: string, phoneNumber: string): Promise<DuplicateCheckResult> {
  assertWedding(weddingId);
  if (typeof phoneNumber !== "string" || !isValidPhone(phoneNumber)) return { possibleDuplicate: false };
  const { count, error } = await createAdminClient()
    .from("rsvps")
    .select("id", { count: "exact", head: true })
    .eq("wedding_id", weddingId)
    .eq("phone_number", normalisePhone(phoneNumber));
  if (error) throw new Error("Duplicate check failed");
  return { possibleDuplicate: (count ?? 0) > 0 };
}

export async function submitRsvp(submission: RsvpSubmission): Promise<RsvpRecord> {
  assertWedding(submission?.wedding_id);
  const guests = Array.isArray(submission.accompanying_guests) ? submission.accompanying_guests : [];
  if (!guests.every((g) => typeof g === "string")) throw new Error("Invalid response");

  // Re-validate with the same rules as the form, then re-normalise.
  const values = {
    guestName: String(submission.guest_name ?? ""),
    phoneNumber: String(submission.phone_number ?? ""),
    attendance: submission.attendance_status === "attending" || submission.attendance_status === "declined" ? submission.attendance_status : null,
    attendeeCount: submission.attendance_status === "attending" ? Number(submission.attendee_count) : 1,
    accompanyingGuests: submission.attendance_status === "attending" ? guests : [],
    message: String(submission.additional_message ?? ""),
  };
  const errors = validateRsvp(values, { maxAttendees: wedding.rsvp.maxAttendees, messageMaxLength: wedding.rsvp.messageMaxLength });
  if (Object.keys(errors).length > 0) throw new Error("Invalid response");

  const { data, error } = await createAdminClient()
    .from("rsvps")
    .insert(toSubmission(values, wedding.rsvp.weddingId))
    .select(RECORD_COLUMNS)
    .single();
  if (error || !data) throw new Error("Could not save the response");
  return data as RsvpRecord;
}
