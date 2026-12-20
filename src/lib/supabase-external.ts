import { createClient } from "@supabase/supabase-js";

export const EXTERNAL_SUPABASE_URL = "https://wvdhaagpwtbbgdhwwxwo.supabase.co";
export const EXTERNAL_SUPABASE_ANON_KEY = "sb_publishable_joBC2E5xLrmV9X_G_cs7cg_m6FHQH79";

export const externalSupabase = createClient(
  EXTERNAL_SUPABASE_URL,
  EXTERNAL_SUPABASE_ANON_KEY
);
