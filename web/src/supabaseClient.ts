import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
const SUPABASE_ANON_KEY: string =
  import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder-anon-key";

let activeAccessToken: string | null = null;

/**
 * Temporary data/storage client while DB tables are still queried from web.
 * All authentication is handled exclusively by the NestJS backend (/auth/*).
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  accessToken: async () => activeAccessToken,
});

export const setSupabaseAccessToken = (token: string | null) => {
  activeAccessToken = token;
};
