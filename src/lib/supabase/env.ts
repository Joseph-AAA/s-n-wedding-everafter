/**
 * Supabase connection settings, read from environment variables
 * (.env.local in development, Project Settings → Environment Variables on Vercel).
 *
 *   NEXT_PUBLIC_SUPABASE_URL       https://<project>.supabase.co
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY  the public "anon" or "publishable" key
 *   SUPABASE_SERVICE_ROLE_KEY      the secret "service_role" or "secret" key — server only, never NEXT_PUBLIC_
 *
 * Until these are set, the site runs exactly as before: RSVPs use the
 * in-memory mock and the gallery shows its placeholders.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True when the public settings are present (safe to check in the browser). */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** Storage bucket for wedding photos (created by supabase/migrations/0001). */
export const PHOTO_BUCKET = "wedding-photos";

/** Public URL of a file in the photo bucket. */
export function photoPublicUrl(storagePath: string): string {
  return `${supabaseUrl}/storage/v1/object/public/${PHOTO_BUCKET}/${storagePath.split("/").map(encodeURIComponent).join("/")}`;
}
