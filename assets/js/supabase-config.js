// Replace these values with your Supabase project credentials.
// Supabase Dashboard > Project Settings > Data API
export const SUPABASE_URL =
  "https://dyiitydlxiazfnnepxge.supabase.co";

export const SUPABASE_ANON_KEY =
  "sb_publishable_YmQgS37H1YmUMkkG_R7AVw_ZqeZEwBB";

export const ADMIN_EMAIL =
  "mfarhandev@gmail.com";

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_SUPABASE") &&
  SUPABASE_ANON_KEY.length > 30 &&
  !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
