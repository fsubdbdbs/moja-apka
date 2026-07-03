/**
 * Suggested safe sun time — how long you can tan before burning, from the live
 * UV index and Fitzpatrick skin type (and optional SPF). Same SED math the
 * active-session engine uses (Module 27).
 */
import { sedLimitFor } from '@/features/onboarding/skinTypes';
import type { SkinTone } from '@/theme';

const SED_FACTOR = 0.021; // SED per (UV · minute)

/** Minutes of exposure before reaching the skin's burn threshold. */
export function safeExposureMinutes(
  uv: number,
  skinType: SkinTone | null,
  spf = 0
): number {
  if (uv <= 0) return Infinity;
  const sedLimit = sedLimitFor(skinType);
  const effectiveUV = spf > 1 ? uv / spf : uv;
  return Math.max(1, Math.round(sedLimit / (effectiveUV * SED_FACTOR)));
}
