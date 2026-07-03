/**
 * Modules 39 & 40 — Wearables + Live Activities (mock, real interface).
 *
 * These are the exact call sites the app will use; today they're no-ops guarded
 * by the connection toggles. To ship for real, drop in a community plugin such
 * as `expo-live-activity` (ActivityKit) and WatchConnectivity behind the same
 * function signatures — no caller changes needed.
 */
import { useConnections } from '@/features/integrations/connections.store';

export interface LiveActivityState {
  timeRemaining: number; // seconds
  spfLevel: number;
  side: string;
}

let activityRunning = false;

/** Module 40 — begin an iOS Live Activity / Dynamic Island for the session. */
export function startLiveActivity(initial: LiveActivityState): void {
  if (!useConnections.getState().liveActivities) return;
  activityRunning = true;
  if (__DEV__) console.log('[LiveActivity] start', initial);
}

/** Module 40 — push an update to the Lock Screen / Dynamic Island. */
export function updateLiveActivity(timeRemaining: number, spfLevel: number): void {
  if (!activityRunning) return;
  if (__DEV__) console.log('[LiveActivity] update', { timeRemaining, spfLevel });
}

export function endLiveActivity(): void {
  if (!activityRunning) return;
  activityRunning = false;
  if (__DEV__) console.log('[LiveActivity] end');
}

/** Module 39 — mirror the live session to a paired Apple Watch / WearOS. */
export function transmitToWatch(state: LiveActivityState): void {
  if (!useConnections.getState().watchConnected) return;
  if (__DEV__) console.log('[Watch] sync', state);
}
