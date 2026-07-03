/**
 * Modules 39, 40, 43 — external integration toggles (mock). Persisted so the
 * "connected" states survive restarts. Real native bridges (WatchConnectivity,
 * ActivityKit, HealthKit) plug in behind these flags later.
 */
import { create } from 'zustand';

import { kv } from '@/lib/storage/kv';

const STORAGE_KEY = 'helios.connections';

export interface Connections {
  watchConnected: boolean; // Module 39
  liveActivities: boolean; // Module 40
  healthSync: boolean; // Module 43
}

const DEFAULTS: Connections = {
  watchConnected: false,
  liveActivities: true,
  healthSync: false,
};

interface ConnectionsStore extends Connections {
  set: (patch: Partial<Connections>) => void;
}

function load(): Connections {
  return { ...DEFAULTS, ...(kv.getObject<Connections>(STORAGE_KEY) ?? {}) };
}

export const useConnections = create<ConnectionsStore>((setState, get) => ({
  ...load(),
  set: (patch) => {
    const { set: _s, ...current } = get();
    const next = { ...current, ...patch };
    kv.setObject(STORAGE_KEY, next);
    setState(patch);
  },
}));
