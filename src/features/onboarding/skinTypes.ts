/**
 * Fitzpatrick skin-type reference data (Module 5 / feeds Group 4 exposure math).
 * `swatch` is a representative tone; `baseMED` is a nominal minimal-erythemal-dose
 * multiplier used later to personalise safe exposure timers.
 */
import type { SkinTone } from '@/theme';

export interface SkinTypeInfo {
  id: SkinTone;
  roman: string;
  label: string;
  description: string;
  swatch: string;
  baseMED: number;
  /** Approx. Standard Erythemal Dose (SED) needed to redden this skin — the
   * burn threshold used by the safe-exposure engine (Module 27). */
  sedLimit: number;
}

export const SKIN_TYPES: SkinTypeInfo[] = [
  {
    id: 'type1',
    roman: 'I',
    label: 'Very fair',
    description: 'Always burns, never tans',
    swatch: '#F6E0D2',
    baseMED: 1,
    sedLimit: 2,
  },
  {
    id: 'type2',
    roman: 'II',
    label: 'Fair',
    description: 'Burns easily, tans minimally',
    swatch: '#F1D0B8',
    baseMED: 1.25,
    sedLimit: 2.5,
  },
  {
    id: 'type3',
    roman: 'III',
    label: 'Medium',
    description: 'Sometimes burns, tans gradually',
    swatch: '#E5B594',
    baseMED: 1.5,
    sedLimit: 3.5,
  },
  {
    id: 'type4',
    roman: 'IV',
    label: 'Olive',
    description: 'Rarely burns, tans well',
    swatch: '#C68C63',
    baseMED: 2,
    sedLimit: 4.5,
  },
  {
    id: 'type5',
    roman: 'V',
    label: 'Brown',
    description: 'Very rarely burns, tans deeply',
    swatch: '#96603C',
    baseMED: 2.5,
    sedLimit: 6,
  },
  {
    id: 'type6',
    roman: 'VI',
    label: 'Deep',
    description: 'Never burns, deeply pigmented',
    swatch: '#5A3722',
    baseMED: 3,
    sedLimit: 8,
  },
];

/** SED burn threshold for a skin type (defaults to fair skin if unknown). */
export function sedLimitFor(id: SkinTone | null): number {
  return SKIN_TYPES.find((s) => s.id === id)?.sedLimit ?? 3;
}
