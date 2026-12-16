import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

/**
 * SERVER ONLY. A Supabase client with the secret service-role key: it bypasses
 * Row Level Security, so only call it from server code that has already
 * checked who is asking (see src/lib/dashboard/auth.ts). The key has no
 * NEXT_PUBLIC_ prefix, so it is never sent to the browser.
 */
export function createAdminClient(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (typeof window !== "undefined") throw new Error("createAdminClient must only run on the server");
  if (!supabaseUrl || !key) throw new Error("Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  return createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** True when the server has everything it needs to talk to Supabase. */
export function hasAdminAccess(): boolean {
  return Boolean(supabaseUrl && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
