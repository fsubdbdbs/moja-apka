/**
 * Local session store (offline-first) backing the Logbook (Module 3) and
 * Calendar (Module 4). MMKV-persisted today; the same interface will later be
 * backed by SQLite + Supabase sync (Group 2). Seeds a few sample sessions on
 * first run so the history/calendar are alive out of the box.
 */
import { create } from 'zustand';

import { kv, StorageKeys } from '@/lib/storage/kv';
import { dayKey, type TanSession } from './types';

function seed(): TanSession[] {
  const now = Date.now();
  const day = 86400000;
  const make = (
    offsetDays: number,
    durationMin: number,
    uv: number,
    spf: number,
    mode: TanSession['mode']
  ): TanSession => {
    const started = new Date(now - offsetDays * day - durationMin * 60000);
    const ended = new Date(now - offsetDays * day);
    return {
      id: `seed-${offsetDays}`,
      startedAt: started.toISOString(),
      endedAt: ended.toISOString(),
      durationMin,
      uvIndexAvg: uv,
      sed: Math.round(uv * durationMin * 0.02 * 10) / 10,
      spf,
      mode,
    };
  };
  return [
    make(1, 42, 6, 30, 'beach'),
    make(3, 28, 5, 50, 'normal'),
    make(6, 55, 7, 15, 'beach'),
    make(9, 20, 4, 0, 'base_tan'),
  ];
}

function load(): TanSession[] {
  const stored = kv.getObject<TanSession[]>(StorageKeys.sessions);
  if (stored) return stored;
  const seeded = seed();
  kv.setObject(StorageKeys.sessions, seeded);
  return seeded;
}

interface SessionStore {
  sessions: TanSession[];
  add: (session: TanSession) => void;
  remove: (id: string) => void;
  getById: (id: string) => TanSession | undefined;
  clearAll: () => void;
}

export const useSessionStore = create<SessionStore>((set, get) => ({
  sessions: load(),
  add: (session) => {
    const next = [session, ...get().sessions];
    kv.setObject(StorageKeys.sessions, next);
    set({ sessions: next });
  },
  remove: (id) => {
    const next = get().sessions.filter((s) => s.id !== id);
    kv.setObject(StorageKeys.sessions, next);
    set({ sessions: next });
  },
  getById: (id) => get().sessions.find((s) => s.id === id),
  clearAll: () => {
    kv.setObject(StorageKeys.sessions, []);
    set({ sessions: [] });
  },
}));

/** Set of exposure day-keys (yyyy-mm-dd) for the calendar. */
export function useExposureDays(): Set<string> {
  const sessions = useSessionStore((s) => s.sessions);
  return new Set(sessions.map((s) => dayKey(s.startedAt)));
}
