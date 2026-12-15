import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const clients = new Map<string, SupabaseClient>();

function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    "";

  return url && anonKey ? { url, anonKey, serviceRoleKey } : null;
}

export function isSupabaseConfigured() {
  return config() !== null;
}

export function getSupabaseClient(
  headers: Record<string, string> = {},
  options: { admin?: boolean } = {},
): SupabaseClient | null {
  const current = config();

  if (!current) return null;

  const key = options.admin && current.serviceRoleKey ? current.serviceRoleKey : current.anonKey;
  const cacheKey = JSON.stringify({ headers, admin: Boolean(options.admin && current.serviceRoleKey) });
  const existing = clients.get(cacheKey);

  if (existing) return existing;

  const client = createClient(current.url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers,
    },
  });

  clients.set(cacheKey, client);

  return client;
}
