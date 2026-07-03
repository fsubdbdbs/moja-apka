/**
 * Settings & Localization (Module 6). Persisted synchronously to MMKV so the UI
 * reflects the right units/language from the first frame. Side effects (haptics
 * toggle, i18n language) are applied on change.
 */
import { create } from 'zustand';

import { setHapticsEnabled } from '@/lib/haptics';
import { setVoiceEnabled } from '@/lib/voice';
import { setLanguage, type Language } from '@/lib/i18n';
import {
  type LengthUnit,
  type TempUnit,
  type TimeFormat,
} from '@/lib/format/units';
import { kv, StorageKeys } from '@/lib/storage/kv';

export interface Settings {
  language: Language;
  timeFormat: TimeFormat;
  tempUnit: TempUnit;
  lengthUnit: LengthUnit;
  haptics: boolean;
  notifications: boolean;
  voice: boolean;
}

const DEFAULTS: Settings = {
  language: 'en',
  timeFormat: '24h',
  tempUnit: 'C',
  lengthUnit: 'cm',
  haptics: true,
  notifications: true,
  voice: true,
};

interface SettingsStore extends Settings {
  update: (patch: Partial<Settings>) => void;
}

function load(): Settings {
  return { ...DEFAULTS, ...(kv.getObject<Settings>(StorageKeys.settings) ?? {}) };
}

const initial = load();
// Apply persisted side effects at boot.
setHapticsEnabled(initial.haptics);
setVoiceEnabled(initial.voice);

export const useSettings = create<SettingsStore>((set, get) => ({
  ...initial,
  update: (patch) => {
    const next = { ...get(), ...patch };
    const { update: _omit, ...persistable } = next;
    kv.setObject(StorageKeys.settings, persistable);
    if (patch.haptics !== undefined) setHapticsEnabled(patch.haptics);
    if (patch.voice !== undefined) setVoiceEnabled(patch.voice);
    if (patch.language) setLanguage(patch.language);
    set(patch);
  },
}));
