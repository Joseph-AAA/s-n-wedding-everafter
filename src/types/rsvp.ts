/**
 * RSVP data shapes. One household = one RSVP, tied to one wedding.
 *
 * `RsvpRecord` mirrors the planned Supabase table (snake_case columns), so a
 * row can be passed straight through once the backend is connected.
 */

export type AttendanceStatus = "attending" | "declined";

/** A stored household response — one row of the future `rsvps` table. */
export interface RsvpRecord {
  /** uuid, primary key. */
  id: string;
  /** The wedding this response belongs to (see `wedding.rsvp.weddingId`). */
  wedding_id: string;
  /** The household representative's full name. */
  guest_name: string;
  /** The representative's phone number, normalised (digits, optional leading "+"). */
  phone_number: string;
  attendance_status: AttendanceStatus;
  /** Everyone attending, the representative included. 0 when declined. */
  attendee_count: number;
  /** Names of the other people attending (attendee_count − 1). Empty when declined. */
  accompanying_guests: string[];
  /** Optional message for the couple; null when left blank. */
  additional_message: string | null;
  /** ISO-8601 timestamps. */
  created_at: string;
  updated_at: string;
}

/** What the form sends — the server assigns id and timestamps. */
export type RsvpSubmission = Omit<RsvpRecord, "id" | "created_at" | "updated_at">;

/** Raw form state, before validation and normalisation. */
export interface RsvpFormValues {
  guestName: string;
  phoneNumber: string;
  attendance: AttendanceStatus | null;
  /** Total attending, the representative included. */
  attendeeCount: number;
  /** One entry per accompanying guest (always attendeeCount − 1 long). */
  accompanyingGuests: string[];
  message: string;
}

/** Validation problems, as codes: the UI translates them (rsvp.errors.<code>). */
export type RsvpErrorCode =
  | "nameRequired"
  | "nameInvalid"
  | "nameTooLong"
  | "phoneRequired"
  | "phoneInvalid"
  | "attendanceRequired"
  | "guestCountRange"
  | "guestCountMismatch"
  | "guestNameRequired"
  | "messageTooLong";

export interface RsvpIssue {
  code: RsvpErrorCode;
  /** Values for the message, e.g. { max: 6 } or { n: 3 }. */
  values?: Record<string, number>;
}

/** Field → problem. Accompanying guests are keyed `guest-0`, `guest-1`… */
export type RsvpFormErrors = Partial<Record<"guestName" | "phoneNumber" | "attendance" | "attendeeCount" | "message" | `guest-${number}`, RsvpIssue>>;

/** Whether this wedding already has a reply from a phone number. */
export interface DuplicateCheckResult {
  possibleDuplicate: boolean;
}

/** What sending an RSVP returns. One reply per phone number: a second one is refused. */
export type RsvpSubmitResult = { ok: true; record: RsvpRecord } | { ok: false; reason: "alreadyReplied" };
