import type { DuplicateCheckResult, RsvpRecord, RsvpSubmission, RsvpSubmitResult } from "@/types/rsvp";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { checkRsvpDuplicate, submitRsvp } from "./actions";

/**
 * Everything the RSVP form needs from a backend. The UI only talks to this
 * interface, so swapping the mock for a Supabase implementation is a
 * one-line change in `rsvpService` below.
 */
export interface RsvpService {
  /** True while responses are not really stored (shown honestly in the UI). */
  readonly isMock: boolean;
  /** Whether this wedding already has a reply from this phone number (checked early, to tell the guest before they fill everything in). */
  checkDuplicate(weddingId: string, phoneNumber: string): Promise<DuplicateCheckResult>;
  /** Saves the reply, or refuses it when this phone number has already replied (the couple can edit replies in the dashboard). */
  submit(submission: RsvpSubmission): Promise<RsvpSubmitResult>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * FRONTEND-ONLY MOCK. Responses are kept in memory for this browser tab and
 * vanish on reload — nothing is sent anywhere. Submitting twice with the same
 * phone number in one visit is refused, as on the real site.
 */
function createMockRsvpService(): RsvpService {
  const responses: RsvpRecord[] = [];
  return {
    isMock: true,
    async checkDuplicate(weddingId, phoneNumber) {
      await wait(250);
      return { possibleDuplicate: responses.some((r) => r.wedding_id === weddingId && r.phone_number === phoneNumber) };
    },
    async submit(submission) {
      await wait(1200);
      if (responses.some((r) => r.wedding_id === submission.wedding_id && r.phone_number === submission.phone_number)) {
        return { ok: false, reason: "alreadyReplied" };
      }
      const now = new Date().toISOString();
      // randomUUID needs a secure context (missing on http://192.168… phone testing).
      const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `mock-${Date.now()}-${responses.length}`;
      const record: RsvpRecord = { ...submission, id, created_at: now, updated_at: now };
      responses.push(record);
      return { ok: true, record };
    },
  };
}

/** Real storage: Server Actions that save to the Supabase `rsvps` table. */
function createSupabaseRsvpService(): RsvpService {
  return {
    isMock: false,
    checkDuplicate: (weddingId, phoneNumber) => checkRsvpDuplicate(weddingId, phoneNumber),
    submit: (submission) => submitRsvp(submission),
  };
}

/** Supabase once it is configured (see src/lib/supabase/env.ts); the mock until then. */
export const rsvpService: RsvpService = isSupabaseConfigured ? createSupabaseRsvpService() : createMockRsvpService();
