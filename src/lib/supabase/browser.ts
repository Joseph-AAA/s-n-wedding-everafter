"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "./env";

let client: SupabaseClient | null = null;

/**
 * Browser client with the public key. It can do nothing on its own (Row Level
 * Security blocks every table); it is only used to upload a photo to a
 * one-time upload link the server created for a signed-in couple.
 */
export function browserClient(): SupabaseClient {
  client ??= createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
