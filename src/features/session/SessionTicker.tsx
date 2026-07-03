/**
 * Global 1s ticker for the active session. Mounted once at the app root so the
 * timer keeps advancing even if the session screen is minimised, and catches up
 * immediately when the app returns to the foreground (Module 11). Also drives
 * the iOS Live Activity (Module 40) and Apple Watch mirror (Module 39).
 */
import { useEffect } from 'react';
import { AppState } from 'react-native';

import {
  endLiveActivity,
  startLiveActivity,
  transmitToWatch,
  updateLiveActivity,
} from '@/lib/wearables';
import { useActiveSession } from './activeSession.store';

export function SessionTicker() {
  const status = useActiveSession((s) => s.status);

  useEffect(() => {
    if (status !== 'running') {
      endLiveActivity();
      return;
    }

    const init = useActiveSession.getState();
    startLiveActivity({
      timeRemaining: Math.max(0, init.plannedMin * 60 - init.elapsedSec),
      spfLevel: init.spf,
      side: String(init.currentSide),
    });

    const push = () => {
      useActiveSession.getState().tick();
      const s = useActiveSession.getState();
      const remaining = Math.max(0, s.plannedMin * 60 - s.elapsedSec);
      updateLiveActivity(remaining, s.spf);
      transmitToWatch({ timeRemaining: remaining, spfLevel: s.spf, side: String(s.currentSide) });
    };

    const id = setInterval(push, 1000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') push();
    });
    return () => {
      clearInterval(id);
      sub.remove();
      endLiveActivity();
    };
  }, [status]);

  return null;
}
