/**
 * Typed access to public env vars (EXPO_PUBLIC_*). The app runs gracefully when
 * backend keys are absent — auth/paywall surfaces show a "not configured" state
 * instead of crashing, so the UI is fully explorable during development.
 */
const get = (key: string): string | undefined => {
  const value = process.env[key];
  return value && value.length > 0 ? value : undefined;
};

export const env = {
  supabaseUrl: get('EXPO_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: get('EXPO_PUBLIC_SUPABASE_ANON_KEY'),
  googleWebClientId: get('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID'),
  googleIosClientId: get('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID'),
  revenueCatIosKey: get('EXPO_PUBLIC_REVENUECAT_IOS_KEY'),
  revenueCatAndroidKey: get('EXPO_PUBLIC_REVENUECAT_ANDROID_KEY'),
  supportEmail: get('EXPO_PUBLIC_SUPPORT_EMAIL') ?? 'support@helios.app',
} as const;

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabaseAnonKey
);

export const isRevenueCatConfigured = Boolean(
  env.revenueCatIosKey || env.revenueCatAndroidKey
);
