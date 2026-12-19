import { createClient } from './client';

/**
 * Supabase Admin Service
 * Uses `@/lib/supabase/client` to check live Supabase connectivity
 * and query/mutate Supabase tables when provisioned, with graceful fallback
 * so the Admin UI remains 100% functional before/after DB migrations.
 */
export async function checkSupabaseConnection() {
  try {
    const supabase = createClient();
    const { error } = await supabase.auth.getSession();
    return {
      connected: !error,
      urlConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      error: error ? error.message : null,
    };
  } catch (err) {
    return {
      connected: false,
      urlConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      error: err.message,
    };
  }
}

export async function syncAdminTable(tableName, fallbackData) {
  try {
    const supabase = createClient();
    const { data, error } = await supabase.from(tableName).select('*').limit(50);
    if (!error && Array.isArray(data) && data.length > 0) {
      return { source: 'supabase', data };
    }
  } catch {
    // Table may not exist yet or RLS active; fall back to local mock state
  }
  return { source: 'mock', data: fallbackData };
}
