/**
 * Module 33 — Mole Tracker archive. Stores moles with a location label and a
 * timeline of photos to visually compare changes over time. NOT a diagnosis —
 * an early-warning archive with disclaimers.
 *
 * Photo URIs come from expo-camera's cache. For a production archive they should
 * be copied to permanent storage (expo-file-system); kept simple here.
 */
import { create } from 'zustand';

import { kv } from '@/lib/storage/kv';

export interface MolePhoto {
  uri: string;
  takenAt: string; // ISO
}

export interface Mole {
  id: string;
  label: string;
  photos: MolePhoto[];
}

const STORAGE_KEY = 'helios.moles';

interface MolesStore {
  moles: Mole[];
  addMole: (label: string, firstPhoto: string) => string;
  addPhoto: (moleId: string, uri: string) => void;
  removeMole: (moleId: string) => void;
  getById: (id: string) => Mole | undefined;
}

function load(): Mole[] {
  return kv.getObject<Mole[]>(STORAGE_KEY) ?? [];
}

function persist(moles: Mole[]) {
  kv.setObject(STORAGE_KEY, moles);
}

export const useMoles = create<MolesStore>((set, get) => ({
  moles: load(),
  addMole: (label, firstPhoto) => {
    const mole: Mole = {
      id: `mole-${Date.now()}`,
      label,
      photos: [{ uri: firstPhoto, takenAt: new Date().toISOString() }],
    };
    const next = [mole, ...get().moles];
    persist(next);
    set({ moles: next });
    return mole.id;
  },
  addPhoto: (moleId, uri) => {
    const next = get().moles.map((m) =>
      m.id === moleId
        ? { ...m, photos: [{ uri, takenAt: new Date().toISOString() }, ...m.photos] }
        : m
    );
    persist(next);
    set({ moles: next });
  },
  removeMole: (moleId) => {
    const next = get().moles.filter((m) => m.id !== moleId);
    persist(next);
    set({ moles: next });
  },
  getById: (id) => get().moles.find((m) => m.id === id),
}));
