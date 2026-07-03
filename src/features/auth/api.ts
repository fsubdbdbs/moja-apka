/**
 * Auth API (Module 1). Email/password + Apple + Google, all funnelled through
 * Supabase. Every call guards on backend configuration so the UI degrades to a
 * clear "not configured" error instead of crashing during development.
 */
import * as AppleAuthentication from 'expo-apple-authentication';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { env } from '@/lib/env';
import { requireSupabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export async function signInWithEmail(email: string, password: string) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signUpWithEmail(email: string, password: string) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function resetPassword(email: string) {
  const supabase = requireSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

/** Native Apple Sign In → Supabase id-token exchange. iOS only. */
export async function signInWithApple() {
  const supabase = requireSupabase();
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });
  if (!credential.identityToken) {
    throw new Error('Apple Sign In failed: no identity token.');
  }
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
  });
  if (error) throw error;
  return data;
}

export const isAppleAuthAvailable = () => Platform.OS === 'ios';

/** Google OAuth via Supabase + an in-app browser session. */
export async function signInWithGoogle() {
  const supabase = requireSupabase();
  const redirectTo = makeRedirectUri({ scheme: 'helios', path: 'auth/callback' });

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;
  if (!data.url) throw new Error('Google Sign In failed: no auth URL.');

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return null;

  const params = new URL(result.url).hash.replace(/^#/, '');
  const parsed = new URLSearchParams(params);
  const access_token = parsed.get('access_token');
  const refresh_token = parsed.get('refresh_token');
  if (!access_token || !refresh_token) return null;

  const { data: sessionData, error: sessionError } =
    await supabase.auth.setSession({ access_token, refresh_token });
  if (sessionError) throw sessionError;
  return sessionData;
}

export { env as authEnv };
