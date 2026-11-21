import "server-only";
import { getSupabaseClient } from "@/lib/supabase";

export function getSupabaseServerClient() {
  return getSupabaseClient();
}

export function getSupabaseAdminClient() {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() || process.env.ADMIN_PASSWORD?.trim();

  if (!secret) return null;

  return getSupabaseClient({ "x-admin-secret": secret });
}
