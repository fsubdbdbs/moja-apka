/**
 * User profile & onboarding state (Module 5). Skin type + weight collected in
 * onboarding; mirrored to Supabase `profiles`/`skin_profiles` when signed in.
 */
import { create } from 'zustand';

import { kv, StorageKeys } from '@/lib/storage/kv';
import type { SkinTone } from '@/theme';

export interface Profile {
  displayName: string | null;
  skinType: SkinTone | null;
  weightKg: number | null;
  onboardingDone: boolean;
}

const DEFAULTS: Profile = {
  displayName: null,
  skinType: null,
  weightKg: null,
  onboardingDone: false,
};

interface ProfileStore extends Profile {
  update: (patch: Partial<Profile>) => void;
  completeOnboarding: () => void;
  reset: () => void;
}

function persist(profile: Profile) {
  kv.setObject(StorageKeys.profile, profile);
}

const initial: Profile = {
  ...DEFAULTS,
  ...(kv.getObject<Profile>(StorageKeys.profile) ?? {}),
};

export const useProfile = create<ProfileStore>((set, get) => ({
  ...initial,
  update: (patch) => {
    const { update, completeOnboarding, reset, ...current } = get();
    const next = { ...current, ...patch };
    persist(next);
    set(patch);
  },
  completeOnboarding: () => {
    const { update, completeOnboarding, reset, ...current } = get();
    const next = { ...current, onboardingDone: true };
    persist(next);
    set({ onboardingDone: true });
  },
  reset: () => {
    persist(DEFAULTS);
    set(DEFAULTS);
  },
}));
