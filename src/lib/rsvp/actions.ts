"use server";

import { headers } from "next/headers";
import { wedding } from "@/data/wedding";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DuplicateCheckResult, RsvpRecord, RsvpSubmission, RsvpSubmitResult } from "@/types/rsvp";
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

/*
 * Flood protection for the public RSVP form, in two layers:
 *  1. Per visitor (by IP): at most PER_IP_LIMIT submissions per window. Kept in
 *     memory, so it is per server instance — a best-effort brake on one person.
 *  2. Site-wide, from the database: at most SITE_LIMIT new responses per window
 *     for this wedding, so a script spread over many IPs or instances still
 *     cannot fill the guest list. Far above what real guests send at once.
 * A blocked submission throws, and the form shows its usual "could not send" message.
 */
const WINDOW_MS = 10 * 60 * 1000;
const PER_IP_LIMIT = 5;
const SITE_LIMIT = 50;
const recentByIp = new Map<string, number[]>();

async function assertNotFlooding() {
  const now = Date.now();
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const times = (recentByIp.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= PER_IP_LIMIT) throw new Error("Too many responses, please try again later");
  // Forget idle visitors so the map cannot grow without bound.
  if (recentByIp.size > 5000) for (const [k, v] of recentByIp) if (v.every((t) => now - t >= WINDOW_MS)) recentByIp.delete(k);

  const { count, error } = await createAdminClient()
    .from("rsvps")
    .select("id", { count: "exact", head: true })
    .eq("wedding_id", wedding.rsvp.weddingId)
    .gte("created_at", new Date(now - WINDOW_MS).toISOString());
  if (error) throw new Error("Could not save the response");
  if ((count ?? 0) >= SITE_LIMIT) throw new Error("Too many responses, please try again later");

  times.push(now);
  recentByIp.set(ip, times);
}

export async function checkRsvpDuplicate(weddingId: string, phoneNumber: string): Promise<DuplicateCheckResult> {
  assertWedding(weddingId);
  if (typeof phoneNumber !== "string" || !isValidPhone(phoneNumber)) return { possibleDuplicate: false };
  return { possibleDuplicate: await hasReplied(weddingId, normalisePhone(phoneNumber)) };
}

/** True when this wedding already has a reply from this (normalised) phone number. */
async function hasReplied(weddingId: string, phone: string): Promise<boolean> {
  const { count, error } = await createAdminClient()
    .from("rsvps")
    .select("id", { count: "exact", head: true })
    .eq("wedding_id", weddingId)
    .eq("phone_number", phone);
  if (error) throw new Error("Could not check the phone number");
  return (count ?? 0) > 0;
}

/**
 * Saves a reply. One reply per phone number: a second one is refused (the
 * guest is asked to contact the couple, who can edit the reply in the
 * dashboard). A unique index enforces the same rule in the database, for two
 * replies sent at the same moment (supabase/migrations/0007).
 */
export async function submitRsvp(submission: RsvpSubmission): Promise<RsvpSubmitResult> {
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
  const row = toSubmission(values, wedding.rsvp.weddingId);
  if (await hasReplied(row.wedding_id, row.phone_number)) return { ok: false, reason: "alreadyReplied" };
  await assertNotFlooding();

  const { data, error } = await createAdminClient().from("rsvps").insert(row).select(RECORD_COLUMNS).single();
  if (error?.code === "23505") return { ok: false, reason: "alreadyReplied" }; // unique index: sent twice at once
  if (error || !data) throw new Error("Could not save the response");
  return { ok: true, record: data as RsvpRecord };
}
