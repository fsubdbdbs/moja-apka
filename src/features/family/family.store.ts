/**
 * Module 37 — Multi-Profile Family Protection. Manage sub-profiles (e.g. a child
 * with a much stricter skin type) that can be co-tracked in a session.
 */
import { create } from 'zustand';

import { sedLimitFor } from '@/features/onboarding/skinTypes';
import { kv } from '@/lib/storage/kv';
import type { SkinTone } from '@/theme';

export interface FamilyMember {
  id: string;
  name: string;
  skinType: SkinTone;
}

const STORAGE_KEY = 'helios.family';

interface FamilyStore {
  members: FamilyMember[];
  addMember: (name: string, skinType: SkinTone) => void;
  removeMember: (id: string) => void;
}

function load(): FamilyMember[] {
  return kv.getObject<FamilyMember[]>(STORAGE_KEY) ?? [];
}

export const useFamily = create<FamilyStore>((set, get) => ({
  members: load(),
  addMember: (name, skinType) => {
    const next = [
      ...get().members,
      { id: `fm-${Date.now()}`, name, skinType },
    ];
    kv.setObject(STORAGE_KEY, next);
    set({ members: next });
  },
  removeMember: (id) => {
    const next = get().members.filter((m) => m.id !== id);
    kv.setObject(STORAGE_KEY, next);
    set({ members: next });
  },
}));

export function memberSedLimit(m: FamilyMember): number {
  return sedLimitFor(m.skinType);
}
