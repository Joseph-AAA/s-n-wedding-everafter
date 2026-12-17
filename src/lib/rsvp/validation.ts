import { wedding } from "@/data/wedding";
import type { RsvpFormErrors, RsvpFormValues, RsvpIssue, RsvpSubmission } from "@/types/rsvp";

/**
 * One form for every phone number: "+" country code + number, digits only.
 * A number typed with "+" or "00" keeps its own country code; one starting
 * with 0 is local (wedding.rsvp.phoneCountryCode); one already starting with
 * that code gets the "+". So "017-312 1310", "0173121310", "60173121310" and
 * "+60 17 312 1310" all become "+60173121310".
 */
export function normalisePhone(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d]/g, "");
  if (!digits) return "";
  const cc = wedding.rsvp.phoneCountryCode;
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `+${cc}${digits.slice(1)}`;
  if (digits.startsWith(cc)) return `+${digits}`;
  return `+${cc}${digits}`;
}

/** 8–15 digits once in international form (E.164 allows at most 15), and only common separators. */
export function isValidPhone(raw: string): boolean {
  if (!/^\+?[\d\s\-().]+$/.test(raw.trim())) return false;
  const digits = normalisePhone(raw).replace("+", "");
  return digits.length >= 8 && digits.length <= 15;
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
