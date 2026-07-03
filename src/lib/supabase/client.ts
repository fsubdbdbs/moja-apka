/**
 * Supabase client (Auth + Postgres + Storage). Modules 1, 2, 8, 10.
 *
 * When env keys are missing the client is `null` and callers fall back to a
 * friendly "backend not configured" path — the app stays fully navigable.
 */
import 'react-native-url-polyfill/auto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { env, isSupabaseConfigured } from '@/lib/env';
import { supabaseStorageAdapter } from '@/lib/storage/kv';

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(env.supabaseUrl!, env.supabaseAnonKey!, {
      auth: {
        storage: supabaseStorageAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/** Narrowing helper: throws a clear error if the backend isn't wired up yet. */
export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env.'
    );
  }
  return supabase;
}
