/**
 * Sun/environment store backed by REAL data (Open-Meteo + GPS). Holds live
 * conditions, today's hourly UV curve and the 7-day forecast, plus the user's
 * environment selection (Module 20). `refresh()` fetches from the device's
 * location; until it resolves, values are neutral zeros (status = 'loading').
 */
import { create } from 'zustand';

import { fetchWeather, uvAtNow, DEFAULT_COORDS } from './api';
import { getCoords } from './location';
import type { Conditions, Coords, ForecastDay, HourlyUV } from './types';
import { environmentFactor, type EnvironmentId } from './uv';

type Status = 'loading' | 'ready' | 'error';

const EMPTY_CONDITIONS: Conditions = {
  uv: 0,
  tempC: 0,
  windKmh: 0,
  clouds: 0,
  humidity: 0,
  ...DEFAULT_COORDS,
};

interface SunStore {
  status: Status;
  coords: Coords;
  conditions: Conditions;
  hourly: HourlyUV[];
  forecast: ForecastDay[];
  environment: EnvironmentId;
  setEnvironment: (id: EnvironmentId) => void;
  /** Fetch real weather for the current GPS location. */
  refresh: () => Promise<void>;
  /** Live UV at the real current time (from today's curve). */
  currentUV: () => number;
  /** Current UV adjusted for the selected environment. */
  effectiveUV: () => number;
}

export const useSun = create<SunStore>((set, get) => ({
  status: 'loading',
  coords: DEFAULT_COORDS,
  conditions: EMPTY_CONDITIONS,
  hourly: [],
  forecast: [],
  environment: 'direct',
  setEnvironment: (environment) => set({ environment }),

  refresh: async () => {
    try {
      const coords = await getCoords();
      const data = await fetchWeather(coords.lat, coords.lng);
      set({
        coords,
        conditions: data.conditions,
        hourly: data.hourly,
        forecast: data.forecast,
        status: 'ready',
      });
    } catch {
      set({ status: 'error' });
    }
  },

  currentUV: () => {
    const { hourly, conditions } = get();
    return hourly.length ? uvAtNow(hourly) : conditions.uv;
  },

  effectiveUV: () => {
    const factor = environmentFactor(get().environment);
    return Math.round(get().currentUV() * factor * 10) / 10;
  },
}));
