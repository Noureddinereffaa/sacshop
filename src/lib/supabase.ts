import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Creates a fresh Supabase client on every call.
// No caching — guarantees env vars are read at call time, not module load time.
// This is critical for Next.js Server Components where module-level code
// may execute before environment variables are available.
export function getSupabase(): SupabaseClient | null {
  // Sanitize variables to prevent "Invalid Compact JWS" if they have hidden spaces or quotes
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/['"]/g, '');
  const rawKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseAnonKey = rawKey?.trim().replace(/['"]/g, '');

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  try {
    return createClient(supabaseUrl, supabaseAnonKey);
  } catch (e) {
    console.warn('[sacshop] Failed to initialize Supabase client:', e)
    return null;
  }
}

// Backward-compatible export for client components.
// Lazy Proxy: the real client is created on first property access, so env vars
// are read at call time (never at module load), and a missing configuration
// throws a clear error instead of silently returning null.
export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const client = getSupabase();
    if (!client) {
      throw new Error(
        "[sacshop] Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY"
      );
    }
    const value = Reflect.get(client as object, prop, client);
    return typeof value === "function" ? (value as (...args: unknown[]) => unknown).bind(client) : value;
  },
});
