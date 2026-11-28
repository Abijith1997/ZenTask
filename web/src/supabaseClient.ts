import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
const SUPABASE_ANON_KEY: string =
  import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder-anon-key";

if (
  !import.meta.env.VITE_SUPABASE_URL ||
  !import.meta.env.VITE_SUPABASE_ANON_KEY
) {
  console.warn(
    "Supabase environment variables are not configured; running in local guest mode."
  );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
