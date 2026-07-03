/**
 * Module 31 — Progressive Body Mapping. Tracks accumulated "sun load" per body
 * part so the user avoids over-exposing always-visible areas (shoulders) while
 * chasing a leg tan. Persisted to MMKV; seeded so the map is alive on first run.
 */
import { create } from 'zustand';

import { kv } from '@/lib/storage/kv';

export type BodyPart =
  | 'head'
  | 'torso'
  | 'leftArm'
  | 'rightArm'
  | 'leftLeg'
  | 'rightLeg';

export const BODY_PARTS: { id: BodyPart; labelKey: string }[] = [
  { id: 'head', labelKey: 'health.partHead' },
  { id: 'torso', labelKey: 'health.partTorso' },
  { id: 'leftArm', labelKey: 'health.partArms' },
  { id: 'rightArm', labelKey: 'health.partArms' },
  { id: 'leftLeg', labelKey: 'health.partLegs' },
  { id: 'rightLeg', labelKey: 'health.partLegs' },
];

export type LoadMap = Record<BodyPart, number>; // 0..1

const STORAGE_KEY = 'helios.bodymap';

const SEED: LoadMap = {
  head: 0.55,
  torso: 0.7,
  leftArm: 0.6,
  rightArm: 0.62,
  leftLeg: 0.2,
  rightLeg: 0.18,
};

interface BodyMapStore {
  load: LoadMap;
  /** Add sun load (0..1 scale) to the given parts, clamped. */
  applyExposure: (parts: BodyPart[], amount: number) => void;
  reset: () => void;
}

function load(): LoadMap {
  return { ...SEED, ...(kv.getObject<LoadMap>(STORAGE_KEY) ?? {}) };
}

export const useBodyMap = create<BodyMapStore>((set, get) => ({
  load: load(),
  applyExposure: (parts, amount) => {
    const next = { ...get().load };
    parts.forEach((p) => {
      next[p] = Math.min(1, Math.max(0, next[p] + amount));
    });
    kv.setObject(STORAGE_KEY, next);
    set({ load: next });
  },
  reset: () => {
    kv.setObject(STORAGE_KEY, SEED);
    set({ load: { ...SEED } });
  },
}));

/** Green (safe) → amber → red (over-exposed) for a 0..1 load. */
export function loadColor(load: number): string {
  if (load < 0.34) return '#3EC46D';
  if (load < 0.67) return '#F5C542';
  return '#EF4444';
}
