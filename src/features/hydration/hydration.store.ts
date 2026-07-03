/**
 * Module 36 — Dynamic Hydration Tracker. Recommends daily water from sun/heat
 * and tracks glasses drunk (resets each day). Persisted to MMKV.
 */
import { create } from 'zustand';

import { kv } from '@/lib/storage/kv';

const STORAGE_KEY = 'helios.hydration';
const GLASS_ML = 250;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

interface Persisted {
  date: string;
  ml: number;
}

interface HydrationStore {
  ml: number;
  drinkGlass: () => void;
  reset: () => void;
}

function load(): number {
  const p = kv.getObject<Persisted>(STORAGE_KEY);
  if (!p || p.date !== todayKey()) return 0;
  return p.ml;
}

export const useHydration = create<HydrationStore>((set, get) => ({
  ml: load(),
  drinkGlass: () => {
    const ml = get().ml + GLASS_ML;
    kv.setObject(STORAGE_KEY, { date: todayKey(), ml });
    set({ ml });
  },
  reset: () => {
    kv.setObject(STORAGE_KEY, { date: todayKey(), ml: 0 });
    set({ ml: 0 });
  },
}));

export const GLASS = GLASS_ML;

/** Recommended daily water (ml) given planned sun exposure and heat. */
export function recommendedMl(durationMin: number, uv: number, tempC: number): number {
  const base = 2000;
  const sweat = durationMin * 8;
  const uvAdj = Math.max(0, uv - 3) * 40;
  const heat = Math.max(0, tempC - 22) * 30;
  return Math.round((base + sweat + uvAdj + heat) / 50) * 50;
}
