import { wedding } from "@/data/wedding";
import type { RsvpFormErrors, RsvpFormValues, RsvpIssue, RsvpSubmission } from "@/types/rsvp";

/**
 * Malaysian phone numbers are stored in the local form, digits only, starting
 * with 0. "016-945 6639", "016 945 6639", "+60 16-945 6639", "60169456639" and
 * "169456639" all become "0169456639", so they count as the same number (one
 * RSVP per number). A number with another country code ("+95 …") keeps its "+"
 * and then fails isValidPhone.
 */
export function normalisePhone(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("0060")) return `0${digits.slice(4)}`;
  if (digits.startsWith("60")) return `0${digits.slice(2)}`;
  if (trimmed.startsWith("+")) return `+${digits}`; // another country
  if (digits.startsWith("0")) return digits;
  return `0${digits}`; // typed without the leading 0
}

/**
 * A Malaysian number: mobile 01x (10 digits, or 11 for 011 and 015) or a
 * landline 03–09 (9 or 10 digits). Spaces, dashes, dots and brackets are fine.
 */
export const MALAYSIAN_PHONE = /^(?:01\d{8,9}|0[3-9]\d{7,8})$/;

export function isValidPhone(raw: string): boolean {
  if (!/^\+?[\d\s\-().]+$/.test(raw.trim())) return false;
  return MALAYSIAN_PHONE.test(normalisePhone(raw));
}

function nameError(value: string, empty: RsvpIssue): RsvpIssue | undefined {
  const v = value.trim();
  if (!v) return empty;
  if (v.length < 2 || !/\p{L}/u.test(v)) return { code: "nameInvalid" };
  if (v.length > 100) return { code: "nameTooLong" };
  return undefined;
}

/** Validates the whole form. An empty object means it can be submitted. Problems are codes, translated by the UI. */
export function validateRsvp(values: RsvpFormValues, opts: { maxAttendees: number; messageMaxLength: number }): RsvpFormErrors {
  const errors: RsvpFormErrors = {};

  const guestName = nameError(values.guestName, { code: "nameRequired" });
  if (guestName) errors.guestName = guestName;

  if (!values.phoneNumber.trim()) errors.phoneNumber = { code: "phoneRequired" };
  else if (!isValidPhone(values.phoneNumber)) errors.phoneNumber = { code: "phoneInvalid" };

  if (!values.attendance) errors.attendance = { code: "attendanceRequired" };

  if (values.attendance === "attending") {
    const n = values.attendeeCount;
    if (!Number.isInteger(n) || n < 1 || n > opts.maxAttendees)
      errors.attendeeCount = { code: "guestCountRange", values: { max: opts.maxAttendees } };
    else if (values.accompanyingGuests.length !== n - 1) errors.attendeeCount = { code: "guestCountMismatch" };

    values.accompanyingGuests.forEach((g, i) => {
      const e = nameError(g, { code: "guestNameRequired", values: { n: i + 2 } });
      if (e) errors[`guest-${i}`] = e;
    });
  }

  if (values.message.length > opts.messageMaxLength)
    errors.message = { code: "messageTooLong", values: { max: opts.messageMaxLength } };

  return errors;
}

/** Converts valid form values into the stored shape. Call only after `validateRsvp` passes. */
export function toSubmission(values: RsvpFormValues, weddingId: string): RsvpSubmission {
  const attending = values.attendance === "attending";
  const message = values.message.trim();
  return {
    wedding_id: weddingId,
    guest_name: values.guestName.trim().replace(/\s+/g, " "),
    phone_number: normalisePhone(values.phoneNumber),
    attendance_status: attending ? "attending" : "declined",
    attendee_count: attending ? values.attendeeCount : 0,
    accompanying_guests: attending ? values.accompanyingGuests.map((g) => g.trim().replace(/\s+/g, " ")) : [],
    additional_message: message || null,
  };
}
