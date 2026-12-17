"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isGalleryCategory, type GalleryCategoryId } from "@/data/gallery";
import { DASHBOARD_SITE_ID, getMember, requireMember } from "@/lib/dashboard/auth";
import { photosTag } from "@/lib/photos/data";
import { isPageSlot, type PageSlotId } from "@/lib/photos/pageSlots";
import { themeTag, validTheme } from "@/lib/theme/data";
import { languagesTag, validLanguages } from "@/lib/languages/data";
import { sanitizeColors, type ThemeColors } from "@/theme-engine";
import { createAdminClient } from "@/lib/supabase/admin";
import { PHOTO_BUCKET } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";

/*
 * Dashboard Server Actions. Each one checks the caller with requireMember()
 * first and only touches rows of the caller's own wedding.
 */

// ── Login ────────────────────────────────────────────────────────────────────

export interface LoginState {
  /** Shown in the couple's language by the login form (dashboard.login.errors.*). */
  error: "missing" | "wrong" | "noAccess" | null;
}

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "missing" };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "wrong" };

  if (!(await getMember())) {
    await supabase.auth.signOut();
    return { error: "noAccess" };
  }
  redirect("/dashboard/guests");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/dashboard/login");
}

// ── Forgotten password ───────────────────────────────────────────────────────

export interface ResetRequestState {
  sent: boolean;
  error: "missing" | null;
}

/** This site's address as the visitor reached it (custom domain, .vercel.app or localhost). */
async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Emails a reset link, but only to people listed in `site_members` for this
 * wedding. The answer is the same either way, so the form can't be used to
 * find out who has access. The link opens /dashboard/auth/confirm, which needs
 * the Supabase "Reset Password" email template to pass `token_hash` (see
 * supabase/email-templates/reset-password.html).
 */
export async function requestPasswordReset(_prev: ResetRequestState, formData: FormData): Promise<ResetRequestState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { sent: false, error: "missing" };

  const db = createAdminClient();
  const { data: row } = await db.from("site_members").select("email").eq("site_id", DASHBOARD_SITE_ID).eq("email", email).maybeSingle();
  if (row) {
    // Errors (e.g. Supabase's one-email-per-minute limit) are not shown, for the same reason.
    await db.auth.resetPasswordForEmail(email, { redirectTo: `${await requestOrigin()}/dashboard/auth/confirm` });
  }
  return { sent: true, error: null };
}

export interface NewPasswordState {
  error: "short" | "mismatch" | "failed" | null;
}

/** Sets a new password for the person who opened a reset link (their session comes from /dashboard/auth/confirm). */
export async function updatePassword(_prev: NewPasswordState, formData: FormData): Promise<NewPasswordState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "short" };
  if (password !== confirm) return { error: "mismatch" };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "failed" };

  if (!(await getMember())) {
    await supabase.auth.signOut();
    redirect("/dashboard/login");
  }
  redirect("/dashboard/guests");
}

// ── Guests ───────────────────────────────────────────────────────────────────

/** Removes one response (e.g. a test entry or a household that asked to be removed). */
export async function deleteRsvp(id: string) {
  const member = await requireMember();
  const { error } = await createAdminClient().from("rsvps").delete().eq("id", id).eq("wedding_id", member.siteId);
  if (error) throw new Error("Could not remove the response");
  revalidatePath("/dashboard/guests");
}

/**
 * The couple changes a reply for a guest who called them (one reply per phone
 * number, so guests can't send a second one): attending or not, and how many
 * people. Fewer people drops the extra guest names; more keeps the names the
 * guest sent (the couple can note the rest themselves).
 */
export async function updateRsvp(id: string, attending: boolean, attendeeCount: number) {
  const member = await requireMember();
  if (attending && (!Number.isInteger(attendeeCount) || attendeeCount < 1 || attendeeCount > 20)) throw new Error("Invalid number of people");
  const db = createAdminClient();
  const { data: row } = await db.from("rsvps").select("accompanying_guests").eq("id", id).eq("wedding_id", member.siteId).maybeSingle();
  if (!row) throw new Error("Response not found");

  const names = (row.accompanying_guests as string[]) ?? [];
  const { error } = await db
    .from("rsvps")
    .update({
      attendance_status: attending ? "attending" : "declined",
      attendee_count: attending ? attendeeCount : 0,
      accompanying_guests: attending ? names.slice(0, attendeeCount - 1) : [],
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("wedding_id", member.siteId);
  if (error) throw new Error("Could not update the response");
  revalidatePath("/dashboard/guests");
}

// ── Photos ───────────────────────────────────────────────────────────────────

const MAX_BATCH = 30;
const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function refreshPhotos(siteId: string) {
  // Guests see the change on their next visit; the dashboard right away.
  revalidateTag(photosTag(siteId), { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/dashboard/photos");
}

export interface UploadTicket {
  path: string;
  token: string;
}

/**
 * Step 1 of an upload: one-time upload links, one per file. The browser
 * then sends each file straight to Supabase Storage (so large photos never
 * pass through the website's server), and calls savePhotos.
 */
export async function createPhotoUploads(types: string[]): Promise<UploadTicket[]> {
  const member = await requireMember();
  if (!Array.isArray(types) || types.length === 0 || types.length > MAX_BATCH) throw new Error("Choose up to 30 photos at a time");
  const storage = createAdminClient().storage.from(PHOTO_BUCKET);
  return Promise.all(
    types.map(async (type) => {
      const ext = EXTENSIONS[type];
      if (!ext) throw new Error("Only JPEG, PNG and WebP photos are supported");
      const path = `${member.siteId}/${crypto.randomUUID()}.${ext}`;
      const { data, error } = await storage.createSignedUploadUrl(path);
      if (error || !data) throw new Error("Could not prepare the upload");
      return { path: data.path, token: data.token };
    }),
  );
}

export interface UploadedPhoto {
  path: string;
  category: GalleryCategoryId;
  width: number;
  height: number;
}

/** Step 2 of an upload: records the uploaded files as gallery photos (added at the end). */
export async function savePhotos(items: UploadedPhoto[]) {
  const member = await requireMember();
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_BATCH) throw new Error("Nothing to save");
  for (const it of items) {
    if (typeof it.path !== "string" || !it.path.startsWith(`${member.siteId}/`) || it.path.includes("..")) throw new Error("Invalid photo");
    if (!isGalleryCategory(it.category)) throw new Error("Invalid category");
  }
  const db = createAdminClient();
  const { data: last } = await db
    .from("photos")
    .select("display_order")
    .eq("site_id", member.siteId)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const start = (last?.display_order ?? 0) + 1;
  const size = (n: unknown) => (Number.isInteger(n) && (n as number) > 0 && (n as number) < 20000 ? (n as number) : null);

  const { error } = await db.from("photos").insert(
    items.map((it, i) => ({
      site_id: member.siteId,
      storage_path: it.path,
      category: it.category,
      display_order: start + i,
      width: size(it.width),
      height: size(it.height),
    })),
  );
  if (error) throw new Error("Could not save the photos");
  refreshPhotos(member.siteId);
}

export interface PhotoChanges {
  category?: GalleryCategoryId;
  published?: boolean;
  alt?: string;
  /** Focus point in percent (0–100), see supabase/migrations/0003. */
  focusX?: number;
  focusY?: number;
}

export async function updatePhoto(id: string, changes: PhotoChanges) {
  const member = await requireMember();
  const patch: Record<string, unknown> = {};
  if (changes.category !== undefined) {
    if (!isGalleryCategory(changes.category)) throw new Error("Invalid category");
    patch.category = changes.category;
  }
  if (changes.published !== undefined) patch.published = Boolean(changes.published);
  if (changes.alt !== undefined) patch.alt = String(changes.alt).trim().slice(0, 200);
  for (const [key, column] of [["focusX", "focus_x"], ["focusY", "focus_y"]] as const) {
    const v = changes[key];
    if (v === undefined) continue;
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 100) throw new Error("Invalid position");
    patch[column] = Math.round(v * 10) / 10;
  }
  if (Object.keys(patch).length === 0) return;

  const { error } = await createAdminClient().from("photos").update(patch).eq("id", id).eq("site_id", member.siteId);
  if (error) throw new Error("Could not update the photo");
  refreshPhotos(member.siteId);
}

/** Saves a new gallery order: `orderedIds` lists every photo of the wedding, first to last. */
export async function reorderPhotos(orderedIds: string[]) {
  const member = await requireMember();
  if (!Array.isArray(orderedIds) || orderedIds.length > 1000) throw new Error("Invalid order");
  const db = createAdminClient();
  const { data, error } = await db.from("photos").select("id").eq("site_id", member.siteId);
  if (error || !data) throw new Error("Could not reorder the photos");
  const own = new Set(data.map((r) => r.id as string));
  if (orderedIds.length !== own.size || !orderedIds.every((id) => own.has(id))) throw new Error("The photo list changed; please reload");

  const results = await Promise.all(
    orderedIds.map((id, i) => db.from("photos").update({ display_order: i + 1 }).eq("id", id).eq("site_id", member.siteId)),
  );
  if (results.some((r) => r.error)) throw new Error("Could not reorder the photos");
  refreshPhotos(member.siteId);
}

export async function deletePhoto(id: string) {
  const member = await requireMember();
  const db = createAdminClient();
  const { data: row } = await db.from("photos").select("storage_path").eq("id", id).eq("site_id", member.siteId).maybeSingle();
  if (!row) return;
  const { error } = await db.from("photos").delete().eq("id", id).eq("site_id", member.siteId);
  if (error) throw new Error("Could not delete the photo");
  await db.storage.from(PHOTO_BUCKET).remove([row.storage_path as string]);
  refreshPhotos(member.siteId);
}

// ── Page photos (fixed spots) ────────────────────────────────────────────────

const validFocus = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100;

/** Puts an uploaded photo (see createPhotoUploads) into a spot, replacing any previous one. */
export async function setPagePhoto(slot: PageSlotId, path: string, width: number, height: number) {
  const member = await requireMember();
  if (!isPageSlot(slot)) throw new Error("Unknown photo spot");
  if (typeof path !== "string" || !path.startsWith(`${member.siteId}/`) || path.includes("..")) throw new Error("Invalid photo");
  const size = (n: unknown) => (Number.isInteger(n) && (n as number) > 0 && (n as number) < 20000 ? (n as number) : null);

  const db = createAdminClient();
  const { data: old } = await db.from("page_photos").select("storage_path").eq("site_id", member.siteId).eq("slot", slot).maybeSingle();
  const { error } = await db.from("page_photos").upsert(
    { site_id: member.siteId, slot, storage_path: path, focus_x: 50, focus_y: 50, width: size(width), height: size(height), updated_at: new Date().toISOString() },
    { onConflict: "site_id,slot" },
  );
  if (error) throw new Error("Could not save the photo");
  if (old && old.storage_path !== path) await db.storage.from(PHOTO_BUCKET).remove([old.storage_path as string]);
  refreshPhotos(member.siteId);
}

export async function setPagePhotoFocus(slot: PageSlotId, x: number, y: number) {
  const member = await requireMember();
  if (!isPageSlot(slot) || !validFocus(x) || !validFocus(y)) throw new Error("Invalid position");
  const { error } = await createAdminClient()
    .from("page_photos")
    .update({ focus_x: Math.round(x * 10) / 10, focus_y: Math.round(y * 10) / 10, updated_at: new Date().toISOString() })
    .eq("site_id", member.siteId)
    .eq("slot", slot);
  if (error) throw new Error("Could not save the position");
  refreshPhotos(member.siteId);
}

/** Empties a spot: the website shows its placeholder again. */
export async function removePagePhoto(slot: PageSlotId) {
  const member = await requireMember();
  if (!isPageSlot(slot)) throw new Error("Unknown photo spot");
  const db = createAdminClient();
  const { data: old } = await db.from("page_photos").select("storage_path").eq("site_id", member.siteId).eq("slot", slot).maybeSingle();
  if (!old) return;
  const { error } = await db.from("page_photos").delete().eq("site_id", member.siteId).eq("slot", slot);
  if (error) throw new Error("Could not remove the photo");
  await db.storage.from(PHOTO_BUCKET).remove([old.storage_path as string]);
  refreshPhotos(member.siteId);
}

// ── Theme ────────────────────────────────────────────────────────────────────

/** Publishes the wedding's theme (a preset, optionally with custom colours) for every guest. */
export async function publishTheme(themeId: string, colors?: Partial<ThemeColors>) {
  const member = await requireMember();
  const config = validTheme({ version: 1, themeId, colors: sanitizeColors(colors) }, member.siteId);
  if (!config) throw new Error("Unknown theme");
  const { error } = await createAdminClient()
    .from("sites")
    .update({ theme: { version: 1, themeId: config.themeId, ...(config.colors ? { colors: config.colors } : {}) } })
    .eq("id", member.siteId);
  if (error) throw new Error("Could not publish the theme");
  revalidateTag(themeTag(member.siteId), { expire: 0 });
  revalidatePath("/", "layout");
}

// ── Languages ────────────────────────────────────────────────────────────────

/** Saves the language first-time guests see, and whether their phone's language comes first. */
export async function saveLanguages(defaultLocale: string, followBrowser: boolean) {
  const member = await requireMember();
  const settings = validLanguages({ defaultLocale, followBrowser: Boolean(followBrowser) });
  if (!settings) throw new Error("Unknown language");
  const { error } = await createAdminClient().from("sites").update({ languages: settings }).eq("id", member.siteId);
  if (error) throw new Error("Could not save the language settings");
  revalidateTag(languagesTag(member.siteId), { expire: 0 });
  revalidatePath("/", "layout");
}
