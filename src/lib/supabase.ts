import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const clients = new Map<string, SupabaseClient>();

function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  return url && anonKey ? { url, anonKey } : null;
}

export function isSupabaseConfigured() {
  return config() !== null;
}

export function getSupabaseClient(headers: Record<string, string> = {}): SupabaseClient | null {
  const current = config();

  if (!current) return null;

  const cacheKey = JSON.stringify(headers);
  const existing = clients.get(cacheKey);

  if (existing) return existing;

  const client = createClient(current.url, current.anonKey, {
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
