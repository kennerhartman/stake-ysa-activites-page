import { createClient } from "@supabase/supabase-js";

const env = import.meta.env.VITE_APP_ENV;

if (env === 'development') {
  console.log('Running in development mode.');
}

const url = env === 'development'
  ? import.meta.env.VITE_SUPABASE_URL
  : `https://${import.meta.env.VITE_API_SUPABASE_ID}.supabase.co`;

const key = env === 'development'
  ? import.meta.env.VITE_SUPABASE_ANON_KEY
  : import.meta.env.VITE_API_SUPABASE_KEY;


if (!url || !key) {
  throw new Error(`Supabase configuration missing for environment: ${env}`);
}

export const supabase = createClient(
  url,
  key,
  {
    auth: {
      "persistSession": true,
      "autoRefreshToken": true,
    }
  }
);
