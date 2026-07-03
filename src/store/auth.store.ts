/**
 * Auth & session state (Modules 1 & 2). Wraps the Supabase session and keeps it
 * in memory + reacts to auth changes. When no backend is configured, the user
 * can "continue as guest" so the whole app stays explorable during development;
 * the guest flag is persisted locally.
 */
import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

import { supabase } from '@/lib/supabase';
import { kv, StorageKeys } from '@/lib/storage/kv';

const GUEST_KEY = 'helios.auth.guest';

interface AuthStore {
  session: Session | null;
  user: User | null;
  guest: boolean;
  /** False until the initial session check resolves (shows splash). */
  ready: boolean;
  isAuthenticated: boolean;
  initialize: () => Promise<void>;
  continueAsGuest: () => void;
  setSession: (session: Session | null) => void;
  signOut: () => Promise<void>;
}

export const useAuth = create<AuthStore>((set, get) => ({
  session: null,
  user: null,
  guest: kv.getString(GUEST_KEY) === 'true',
  ready: false,
  isAuthenticated: kv.getString(GUEST_KEY) === 'true',

  initialize: async () => {
    if (!supabase) {
      set({ ready: true });
      return;
    }
    const {
      data: { session },
    } = await supabase.auth.getSession();
    set({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session) || get().guest,
      ready: true,
    });

    supabase.auth.onAuthStateChange((_event, nextSession) => {
      set({
        session: nextSession,
        user: nextSession?.user ?? null,
        isAuthenticated: Boolean(nextSession) || get().guest,
      });
    });
  },

  continueAsGuest: () => {
    kv.set(GUEST_KEY, 'true');
    set({ guest: true, isAuthenticated: true });
  },

  setSession: (session) =>
    set({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session) || get().guest,
    }),

  signOut: async () => {
    kv.delete(GUEST_KEY);
    if (supabase) await supabase.auth.signOut();
    set({ session: null, user: null, guest: false, isAuthenticated: false });
  },
}));
