/**
 * Thin action layer over the auth API: centralises error alerts + haptics and
 * bridges results into the auth store. Screens own their own loading state.
 */
import { useState } from 'react';
import { Alert } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useAuth } from '@/store/auth.store';
import {
  signInWithApple,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from './api';

export function useAuthActions() {
  const [loading, setLoading] = useState(false);
  const setSession = useAuth((s) => s.setSession);
  const continueAsGuest = useAuth((s) => s.continueAsGuest);

  async function run(fn: () => Promise<unknown>): Promise<boolean> {
    setLoading(true);
    try {
      await fn();
      haptics.success();
      return true;
    } catch (err) {
      haptics.error();
      Alert.alert(
        'Something went wrong',
        err instanceof Error ? err.message : 'Please try again.'
      );
      return false;
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    signIn: (email: string, password: string) =>
      run(() => signInWithEmail(email, password)),
    signUp: (email: string, password: string) =>
      run(() => signUpWithEmail(email, password)),
    signInApple: () =>
      run(async () => {
        const data = await signInWithApple();
        if (data?.session) setSession(data.session);
      }),
    signInGoogle: () =>
      run(async () => {
        const data = await signInWithGoogle();
        if (data?.session) setSession(data.session);
      }),
    continueAsGuest,
  };
}
