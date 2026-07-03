/** Tanning session model (Modules 3 & 4). Fuller lifecycle arrives in Group 2. */
export type SessionMode = 'normal' | 'beach' | 'base_tan';

export interface TanSession {
  id: string;
  /** ISO timestamps. */
  startedAt: string;
  endedAt: string;
  durationMin: number;
  /** Average UV index over the session. */
  uvIndexAvg: number;
  /** Accumulated Standard Erythemal Dose. */
  sed: number;
  /** SPF used, 0 = none. */
  spf: number;
  mode: SessionMode;
  notes?: string;
}

import { format } from 'date-fns';

/** Local yyyy-MM-dd key used by the calendar to mark exposure days. Computed in
 * local time (not UTC) so days don't shift across timezones. */
export function dayKey(iso: string): string {
  return format(new Date(iso), 'yyyy-MM-dd');
}
