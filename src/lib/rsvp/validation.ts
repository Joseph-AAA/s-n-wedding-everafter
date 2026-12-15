import type { RsvpFormErrors, RsvpFormValues, RsvpIssue, RsvpSubmission } from "@/types/rsvp";

/** Removes spaces, dashes, dots and brackets; keeps a leading "+". "+60 12-345 6789" → "+60123456789". */
export function normalisePhone(raw: string): string {
  const trimmed = raw.trim();
  const plus = trimmed.startsWith("+") ? "+" : "";
  return plus + trimmed.replace(/[^\d]/g, "");
}

/** 8–15 digits (E.164 allows at most 15), an optional leading "+", and only common separators. */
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
