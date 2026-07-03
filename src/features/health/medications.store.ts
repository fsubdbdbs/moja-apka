/**
 * Module 30 — Med/Cosmetic Interaction Analyzer. Toggles for common
 * photosensitizing agents. If ANY is active, a drastic 0.5x multiplier is
 * applied to the safe-exposure limit. Persisted to MMKV.
 */
import { create } from 'zustand';

import type { IconName } from '@/components/ui';
import { kv } from '@/lib/storage/kv';

export interface Photosensitizer {
  id: string;
  labelKey: string;
  icon: IconName;
}

export const PHOTOSENSITIZERS: Photosensitizer[] = [
  { id: 'retinol', labelKey: 'health.medRetinol', icon: 'sparkles' },
  { id: 'antibiotics', labelKey: 'health.medAntibiotics', icon: 'medkit' },
  { id: 'ahaBha', labelKey: 'health.medAcids', icon: 'flask' },
  { id: 'ibuprofen', labelKey: 'health.medNsaid', icon: 'bandage' },
  { id: 'stJohns', labelKey: 'health.medStJohns', icon: 'leaf' },
];

const STORAGE_KEY = 'helios.medications';

type ActiveMap = Record<string, boolean>;

interface MedicationsStore {
  active: ActiveMap;
  toggle: (id: string) => void;
  anyActive: () => boolean;
  /** Multiplier applied to the safe-exposure SED limit. */
  multiplier: () => number;
}

function load(): ActiveMap {
  return kv.getObject<ActiveMap>(STORAGE_KEY) ?? {};
}

export const useMedications = create<MedicationsStore>((set, get) => ({
  active: load(),
  toggle: (id) => {
    const next = { ...get().active, [id]: !get().active[id] };
    kv.setObject(STORAGE_KEY, next);
    set({ active: next });
  },
  anyActive: () => Object.values(get().active).some(Boolean),
  multiplier: () => (get().anyActive() ? 0.5 : 1),
}));
