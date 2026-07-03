/** UV categorisation, environment factors and the wind-masking heuristic. */
import type { Conditions } from './types';

export interface UVCategory {
  labelKey: string;
  color: string; // WHO-standard UV colors (theme-independent)
}

export function uvCategory(uv: number): UVCategory {
  if (uv < 3) return { labelKey: 'sun.uvLow', color: '#3EC46D' };
  if (uv < 6) return { labelKey: 'sun.uvModerate', color: '#F5C542' };
  if (uv < 8) return { labelKey: 'sun.uvHigh', color: '#F59E3B' };
  if (uv < 11) return { labelKey: 'sun.uvVeryHigh', color: '#EF4444' };
  return { labelKey: 'sun.uvExtreme', color: '#A855F7' };
}

export type EnvironmentId = 'direct' | 'tree' | 'glass';

export interface EnvironmentInfo {
  id: EnvironmentId;
  labelKey: string;
  /** Short label for the segmented control (avoids clipping). */
  shortKey: string;
  /** Multiplier applied to base UV. */
  factor: number;
  noteKey: string;
}

export const ENVIRONMENTS: EnvironmentInfo[] = [
  { id: 'direct', labelKey: 'sun.envDirect', shortKey: 'sun.envDirectShort', factor: 1, noteKey: 'sun.noteDirect' },
  { id: 'tree', labelKey: 'sun.envTree', shortKey: 'sun.envTreeShort', factor: 0.5, noteKey: 'sun.noteTree' },
  { id: 'glass', labelKey: 'sun.envGlass', shortKey: 'sun.envGlassShort', factor: 0.4, noteKey: 'sun.noteGlass' },
];

export function environmentFactor(id: EnvironmentId): number {
  return ENVIRONMENTS.find((e) => e.id === id)?.factor ?? 1;
}

/**
 * Module 21 — deceptive-burn heuristic. Strong UV whose burning sensation is
 * masked by cool air or cooling wind.
 */
export function windMaskingRisk(c: Conditions): boolean {
  return c.uv >= 6 && (c.tempC < 22 || c.windKmh > 20);
}
