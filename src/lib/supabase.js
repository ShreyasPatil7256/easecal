import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  // Fails loudly instead of a confusing "Invalid API key" error at signup time.
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Check your .env file against .env.example, " +
      "and make sure the key comes from the SAME project as the URL (Supabase Dashboard → Settings → API)."
  );
}

export const supabase = createClient(url, key, {
  auth: { storage: localStorage, persistSession: true, autoRefreshToken: true },
});
