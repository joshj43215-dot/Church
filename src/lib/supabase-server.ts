import "server-only";
import { getSupabaseClient } from "@/lib/supabase";

export function getSupabaseServerClient() {
  return getSupabaseClient();
}

export function getSupabaseAdminClient() {
  // Prefer a real Supabase service role key (bypasses RLS for server-side writes).
  // Fallback keeps legacy behavior.
  const hasServiceRole = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_SECRET_KEY?.trim(),
  );

  return getSupabaseClient({}, { admin: hasServiceRole });
}
