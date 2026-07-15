import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  `https://${import.meta.env.VITE_API_SUPABASE_ID}.supabase.co`,
  import.meta.env.VITE_API_SUPABASE_KEY,
  {
    auth: {
      "persistSession": true,
      "autoRefreshToken": true,
    }
  }
);
