/**
 * Module 35 — Base Tan Pre-vacation Builder. Generates a ramp of safe
 * micro-exposures from today until a flight date so the user builds melanin
 * gradually instead of frying on day 1.
 */
import type { SkinTone } from '@/theme';

export interface BaseTanDay {
  date: string; // yyyy-mm-dd
  minutes: number;
  dayIndex: number;
}

const START_MIN: Record<SkinTone, number> = {
  type1: 6,
  type2: 8,
  type3: 10,
  type4: 12,
  type5: 15,
  type6: 18,
};
const STEP_MIN: Record<SkinTone, number> = {
  type1: 2,
  type2: 3,
  type3: 4,
  type4: 5,
  type5: 6,
  type6: 7,
};
const CAP_MIN = 60;

export function daysUntil(flight: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const f = new Date(flight);
  f.setHours(0, 0, 0, 0);
  return Math.round((f.getTime() - today.getTime()) / 86400000);
}

export function generateBaseTanPlan(
  flight: Date,
  skinType: SkinTone | null
): BaseTanDay[] {
  const total = daysUntil(flight);
  if (total <= 0) return [];
  const type = skinType ?? 'type2';
  const start = START_MIN[type];
  const step = STEP_MIN[type];

  const base = new Date();
  base.setHours(0, 0, 0, 0);

  return Array.from({ length: Math.min(total, 21) }, (_, i) => {
    const date = new Date(base);
    date.setDate(base.getDate() + i);
    return {
      date: date.toISOString().slice(0, 10),
      minutes: Math.min(CAP_MIN, start + i * step),
      dayIndex: i,
    };
  });
}
