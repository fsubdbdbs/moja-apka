/**
 * Fast synchronous key-value storage (MMKV). Used for settings, the theme
 * choice (read synchronously at boot to avoid a flash of the wrong theme) and
 * as the persistence adapter for the Supabase auth session.
 */
import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV({ id: 'helios' });

export const kv = {
  getString(key: string): string | null {
    return storage.getString(key) ?? null;
  },
  set(key: string, value: string): void {
    storage.set(key, value);
  },
  delete(key: string): void {
    storage.remove(key);
  },
  getObject<T>(key: string): T | null {
    const raw = storage.getString(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  setObject(key: string, value: unknown): void {
    storage.set(key, JSON.stringify(value));
  },
};

/** Storage keys — centralised to avoid typos / collisions. */
export const StorageKeys = {
  themeMode: 'helios.theme.mode',
  settings: 'helios.settings',
  profile: 'helios.profile',
  onboardingDone: 'helios.onboarding.done',
  sessions: 'helios.sessions',
  supabaseAuth: 'helios.supabase.auth',
} as const;

/**
 * Async storage adapter for @supabase/supabase-js. MMKV is synchronous; we wrap
 * it in promises to satisfy the SupportedStorage interface.
 */
export const supabaseStorageAdapter = {
  getItem: (key: string): Promise<string | null> =>
    Promise.resolve(storage.getString(key) ?? null),
  setItem: (key: string, value: string): Promise<void> => {
    storage.set(key, value);
    return Promise.resolve();
  },
  removeItem: (key: string): Promise<void> => {
    storage.remove(key);
    return Promise.resolve();
  },
};
