/**
 * Module 28 — Vitamin D Estimator. Rough model of vitamin D synthesised during a
 * session from duration, UV, body weight and % of skin exposed. Educational, not
 * medical advice.
 */
import type { SessionMode, TanSession } from '@/features/sessions/types';

/** Mock "% of body exposed" by session mode. */
export function bodyExposedFraction(mode: SessionMode): number {
  switch (mode) {
    case 'beach':
      return 0.6; // swimwear
    case 'base_tan':
      return 0.35;
    default:
      return 0.25;
  }
}

export interface VitaminDResult {
  iu: number;
  exposedPct: number;
  cappedByUV: boolean;
}

/**
 * Vitamin D synthesis saturates: past ~1 MED the skin stops producing more.
 * We approximate IU ≈ base * UVfactor * exposed * durationFactor, capped.
 */
export function estimateVitaminD(session: TanSession, weightKg: number | null): VitaminDResult {
  const exposed = bodyExposedFraction(session.mode);
  const uvFactor = Math.min(1, session.uvIndexAvg / 6); // saturates by UV 6
  const minutes = session.durationMin;
  // Synthesis plateaus around ~20 min of strong sun on exposed skin.
  const durationFactor = Math.min(1, minutes / 20);
  const weightAdj = weightKg ? Math.min(1.2, 70 / weightKg) : 1; // lighter → higher per-kg
  const MAX_IU = 20000;

  const iu = Math.round(MAX_IU * uvFactor * exposed * durationFactor * weightAdj);
  return {
    iu: Math.min(MAX_IU, iu),
    exposedPct: Math.round(exposed * 100),
    cappedByUV: durationFactor >= 1,
  };
}
