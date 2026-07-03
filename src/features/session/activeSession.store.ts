/**
 * Active tanning session engine (Group 2 core).
 *
 * 100% local & offline (Module 11): all timing is derived from wall-clock
 * timestamps, so it survives the app being backgrounded and never needs the
 * network. Drives the flip rotator (14), pause/resume (13), SPF wash-off (16),
 * voice (15) + haptic (14) milestones, and beach mode (12). On finish it writes
 * a TanSession into the logbook store (Module 3).
 */
import { create } from 'zustand';

import { haptics } from '@/lib/haptics';
import { voice } from '@/lib/voice';
import i18n from '@/lib/i18n';
import { scheduleAfterSun } from '@/lib/notifications';
import { toast } from '@/lib/toast';
import { sedLimitFor } from '@/features/onboarding/skinTypes';
import { useMedications } from '@/features/health/medications.store';
import { useConnections } from '@/features/integrations/connections.store';
import { useSun } from '@/features/sun/sun.store';
import { useSessionStore } from '@/features/sessions/store';
import type { SessionMode, TanSession } from '@/features/sessions/types';
import { useProfile } from '@/store/profile.store';
import { useSettings } from '@/store/settings.store';

export type SessionStatus = 'setup' | 'running' | 'paused' | 'finished';

/** Payload shared over QR for group sync (Module 17). */
export interface SyncPayload {
  startedAt: number;
  plannedMin: number;
  segments: number;
  uvIndex: number;
  spf: number;
  mode: SessionMode;
}

/** Module 32 — a newly uncovered patch of skin, tracked separately. */
export interface FreshSkin {
  startedAtSec: number;
  sed: number;
  sedLimit: number;
  alarmed: boolean;
}

/** Module 37 — a co-tracked family member (e.g. child) with a stricter limit. */
export interface SessionChild {
  name: string;
  sedLimit: number;
  alarmed: boolean;
}

interface StartOptions {
  plannedMin?: number;
  segments?: number;
  uvIndex?: number;
  spf?: number;
  mode?: SessionMode;
  /** Absolute start time — used when joining a friend's session so flips align. */
  startedAt?: number;
}

interface ActiveSessionState {
  status: SessionStatus;
  startedAt: number | null;
  pausedAt: number | null;
  pausedTotalMs: number;

  plannedMin: number;
  segments: number;
  uvIndex: number;
  initialSpf: number;
  spf: number;
  spfActive: boolean;
  mode: SessionMode;
  beachMode: boolean;

  // ── Health engine (Group 4) ──
  /** Base UV at start; the live `uvIndex` drifts around this (Module 27). */
  baseUV: number;
  /** SED burn threshold (skin type × meds), captured at start (Modules 27/30). */
  sedLimit: number;
  /** Live projection: seconds until the safe SED limit is reached. */
  safeSecondsRemaining: number;
  spfAppliedAtSec: number;
  spfWashedOff: boolean;
  spfAlarmed: boolean;
  burnAlarmed: boolean;
  lastElapsedSec: number;
  lastUvChangeSec: number;
  /** Module 32 — freshly uncovered skin with its own lower limit. */
  freshSkin: FreshSkin | null;
  /** Module 37 — co-tracked child/family member. */
  child: SessionChild | null;

  // runtime (refreshed by tick)
  elapsedSec: number;
  sed: number;
  currentSide: number;

  // milestone bookkeeping
  announcedSide: number;
  announcedHalfway: boolean;

  // config (setup screen)
  setPlannedMin: (min: number) => void;
  setSpf: (spf: number) => void;
  setSegments: (segments: number) => void;
  setMode: (mode: SessionMode) => void;

  // lifecycle
  start: (opts?: StartOptions) => void;
  tick: () => void;
  pause: () => void;
  resume: () => void;
  flipNow: () => void;
  washOff: () => void;
  reapplySpf: () => void;
  exposeFreshSkin: () => void;
  attachChild: (name: string, sedLimit: number) => void;
  detachChild: () => void;
  toggleBeachMode: () => void;
  stop: (save: boolean) => TanSession | null;
  reset: () => void;

  getSyncPayload: () => SyncPayload | null;
}

const SED_FACTOR = 0.021; // rough SED per (UV·minute)
const SAFE_CAP_SEC = 24 * 3600;

function computeElapsedSec(s: ActiveSessionState, now: number): number {
  if (!s.startedAt) return 0;
  const end = s.status === 'paused' && s.pausedAt ? s.pausedAt : now;
  return Math.max(0, Math.floor((end - s.startedAt - s.pausedTotalMs) / 1000));
}

/** UV actually reaching the skin after the current SPF layer (Module 29). */
function skinUV(liveUV: number, spfCurrent: number): number {
  return spfCurrent > 1 ? liveUV / spfCurrent : liveUV;
}

/** SPF layer lasts ~2h at UV6, degrading faster in stronger sun (Module 29). */
function protectionDurationMin(uv: number): number {
  return 120 * (6 / Math.min(12, Math.max(3, uv)));
}

/** Current (degraded) SPF value given when it was applied and the live UV. */
function currentSpf(
  initialSpf: number,
  appliedAtSec: number,
  elapsedSec: number,
  washedOff: boolean,
  uv: number
): number {
  if (washedOff || initialSpf <= 0) return 0;
  const elapsedMin = (elapsedSec - appliedAtSec) / 60;
  const remaining = 1 - elapsedMin / protectionDurationMin(uv);
  return Math.max(0, Math.round(initialSpf * remaining));
}

export const useActiveSession = create<ActiveSessionState>((set, get) => ({
  status: 'setup',
  startedAt: null,
  pausedAt: null,
  pausedTotalMs: 0,

  plannedMin: 30,
  segments: 2,
  uvIndex: 6,
  initialSpf: 30,
  spf: 30,
  spfActive: true,
  mode: 'beach',
  beachMode: false,

  baseUV: 6,
  sedLimit: 3.5,
  safeSecondsRemaining: 0,
  spfAppliedAtSec: 0,
  spfWashedOff: false,
  spfAlarmed: false,
  burnAlarmed: false,
  lastElapsedSec: 0,
  lastUvChangeSec: 0,
  freshSkin: null,
  child: null,

  elapsedSec: 0,
  sed: 0,
  currentSide: 0,

  announcedSide: 0,
  announcedHalfway: false,

  setPlannedMin: (min) => set({ plannedMin: min }),
  setSpf: (spf) => set({ spf, initialSpf: spf, spfActive: spf > 0 }),
  setSegments: (segments) => set({ segments }),
  setMode: (mode) => set({ mode }),

  start: (opts = {}) => {
    const s = get();
    const startedAt = opts.startedAt ?? Date.now();
    const plannedMin = opts.plannedMin ?? s.plannedMin;
    const segments = opts.segments ?? s.segments;
    const realUV = useSun.getState().currentUV();
    const uvIndex = opts.uvIndex ?? (realUV > 0 ? realUV : s.uvIndex);
    const spf = opts.spf ?? s.initialSpf;

    // If joining late (group sync), align milestone flags to elapsed time.
    const elapsedSec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
    const segLen = (plannedMin * 60) / segments;
    const sideAtStart = Math.min(segments - 1, Math.floor(elapsedSec / segLen));

    // Modules 27 & 30 — burn threshold from skin type, halved by photosensitizers.
    const skinType = useProfile.getState().skinType;
    const medMultiplier = useMedications.getState().multiplier();
    const sedLimit = Math.round(sedLimitFor(skinType) * medMultiplier * 100) / 100;

    haptics.sessionStart();
    set({
      status: 'running',
      startedAt,
      pausedAt: null,
      pausedTotalMs: 0,
      plannedMin,
      segments,
      uvIndex,
      baseUV: uvIndex,
      sedLimit,
      initialSpf: spf,
      spf,
      spfActive: spf > 0,
      spfAppliedAtSec: elapsedSec,
      spfWashedOff: false,
      spfAlarmed: false,
      burnAlarmed: false,
      lastElapsedSec: elapsedSec,
      lastUvChangeSec: elapsedSec,
      safeSecondsRemaining: SAFE_CAP_SEC,
      freshSkin: null,
      mode: opts.mode ?? s.mode,
      elapsedSec,
      sed: 0,
      currentSide: sideAtStart,
      announcedSide: sideAtStart,
      announcedHalfway: elapsedSec >= (plannedMin * 60) / 2,
    });
  },

  tick: () => {
    const s = get();
    if (s.status !== 'running') return;

    const now = Date.now();
    const elapsedSec = computeElapsedSec(s, now);
    const plannedSec = s.plannedMin * 60;
    const dtMin = Math.max(0, (elapsedSec - s.lastElapsedSec) / 60);

    // Module 27 — real live UV sampled from the Open-Meteo curve every 30s, so
    // the safe time expands when a cloud rolls in and shrinks in strong sun.
    let liveUV = s.uvIndex;
    let lastUvChangeSec = s.lastUvChangeSec;
    if (elapsedSec - s.lastUvChangeSec >= 30) {
      const realUV = useSun.getState().currentUV();
      if (realUV > 0) liveUV = realUV;
      lastUvChangeSec = elapsedSec;
    }

    // Module 29 — SPF degradation.
    const spf = currentSpf(s.initialSpf, s.spfAppliedAtSec, elapsedSec, s.spfWashedOff, liveUV);
    const spfActive = spf > 1;

    // Module 27 — non-linear SED accrual on protected skin.
    const skin = skinUV(liveUV, spf);
    const sed = Math.round((s.sed + skin * dtMin * SED_FACTOR) * 1000) / 1000;
    const sedRatePerSec = (skin * SED_FACTOR) / 60;
    const safeSecondsRemaining =
      sedRatePerSec > 0
        ? Math.min(SAFE_CAP_SEC, Math.max(0, (s.sedLimit - sed) / sedRatePerSec))
        : SAFE_CAP_SEC;

    // Module 32 — fresh skin accrues faster (no SPF, lower limit).
    let freshSkin = s.freshSkin;
    if (freshSkin) {
      const fSed = Math.round((freshSkin.sed + liveUV * dtMin * SED_FACTOR) * 1000) / 1000;
      freshSkin = { ...freshSkin, sed: fSed };
    }

    const segLen = plannedSec / s.segments;
    const currentSide = Math.min(s.segments - 1, Math.floor(elapsedSec / segLen));

    const patch: Partial<ActiveSessionState> = {
      elapsedSec,
      lastElapsedSec: elapsedSec,
      uvIndex: liveUV,
      lastUvChangeSec,
      spf,
      spfActive,
      sed,
      safeSecondsRemaining,
      currentSide,
      freshSkin,
    };

    // Flip milestone (Module 14 + 15).
    if (currentSide > s.announcedSide) {
      patch.announcedSide = currentSide;
      haptics.flipAlarm();
      voice.say('session.voiceFlip');
    }
    // Halfway milestone.
    if (!s.announcedHalfway && elapsedSec >= plannedSec / 2 && elapsedSec > 0) {
      patch.announcedHalfway = true;
      voice.say('session.voiceHalfway');
    }
    // Module 29 — SPF critically low.
    if (
      !s.spfAlarmed &&
      !s.spfWashedOff &&
      s.initialSpf > 0 &&
      spf <= Math.max(2, s.initialSpf * 0.2)
    ) {
      patch.spfAlarmed = true;
      haptics.warning();
      voice.say('session.voiceReapply');
    }
    // Module 27 — safe SED limit reached (burn risk).
    if (!s.burnAlarmed && sed >= s.sedLimit) {
      patch.burnAlarmed = true;
      haptics.flipAlarm();
      voice.say('health.voiceBurn');
    }
    // Module 32 — fresh skin limit reached.
    if (freshSkin && !freshSkin.alarmed && freshSkin.sed >= freshSkin.sedLimit) {
      patch.freshSkin = { ...freshSkin, alarmed: true };
      haptics.warning();
      voice.say('health.voiceFreshBurn');
    }
    // Module 37 — co-tracked child reached their (stricter) limit first.
    if (s.child && !s.child.alarmed && sed >= s.child.sedLimit) {
      patch.child = { ...s.child, alarmed: true };
      haptics.flipAlarm();
      voice.say('family.voiceChild');
    }

    set(patch);

    // Auto-finish.
    if (elapsedSec >= plannedSec) {
      voice.say('session.voiceComplete');
      get().stop(true);
    }
  },

  pause: () => {
    if (get().status !== 'running') return;
    haptics.medium();
    set({ status: 'paused', pausedAt: Date.now() });
  },

  resume: () => {
    const s = get();
    if (s.status !== 'paused' || !s.pausedAt) return;
    haptics.medium();
    set({
      status: 'running',
      pausedTotalMs: s.pausedTotalMs + (Date.now() - s.pausedAt),
      pausedAt: null,
    });
  },

  /** Manual flip (Module 14) — advances the side and re-arms the next reminder. */
  flipNow: () => {
    const s = get();
    const next = Math.min(s.segments - 1, s.currentSide + 1);
    haptics.flipAlarm();
    set({ currentSide: next, announcedSide: next });
  },

  /** Towel/sand wash-off (Module 16): SPF protection instantly drops to zero. */
  washOff: () => {
    haptics.warning();
    voice.say('session.voiceReapply');
    set({ spf: 0, spfActive: false, spfWashedOff: true });
  },

  /** Reapply a fresh SPF layer (Modules 16 & 29) — resets the degradation clock. */
  reapplySpf: () => {
    const s = get();
    const applied = s.initialSpf > 0 ? s.initialSpf : 30;
    haptics.success();
    set({
      initialSpf: applied,
      spf: applied,
      spfActive: true,
      spfWashedOff: false,
      spfAlarmed: false,
      spfAppliedAtSec: s.elapsedSec,
    });
  },

  /** Module 32 — uncover a new patch of skin that burns faster than the rest. */
  exposeFreshSkin: () => {
    const s = get();
    if (s.status === 'setup') return;
    haptics.warning();
    voice.say('health.voiceFreshSkin');
    set({
      freshSkin: {
        startedAtSec: s.elapsedSec,
        sed: 0,
        sedLimit: Math.round(s.sedLimit * 0.5 * 100) / 100,
        alarmed: false,
      },
    });
  },

  /** Module 37 — co-track a child/family member with a stricter burn limit. */
  attachChild: (name, sedLimit) => {
    haptics.selection();
    set({ child: { name, sedLimit, alarmed: false } });
  },
  detachChild: () => set({ child: null }),

  toggleBeachMode: () => {
    haptics.selection();
    set((s) => ({ beachMode: !s.beachMode }));
  },

  stop: (save) => {
    const s = get();
    let record: TanSession | null = null;
    if (save && s.startedAt && s.elapsedSec > 5) {
      record = {
        id: `sess-${s.startedAt}`,
        startedAt: new Date(s.startedAt).toISOString(),
        endedAt: new Date().toISOString(),
        durationMin: Math.max(1, Math.round(s.elapsedSec / 60)),
        uvIndexAvg: s.uvIndex,
        sed: s.sed,
        spf: s.initialSpf,
        mode: s.mode,
      };
      useSessionStore.getState().add(record);
      haptics.celebrate();
      // Module 34 — schedule the after-sun recovery reminder.
      if (useSettings.getState().notifications) {
        void scheduleAfterSun();
      }
      // Module 43 — mirror the session to Apple Health / Google Fit (mock).
      if (useConnections.getState().healthSync) {
        toast(i18n.t('connections.healthExported'), 'fitness');
      }
    }
    voice.stop();
    get().reset();
    return record;
  },

  reset: () =>
    set({
      status: 'setup',
      startedAt: null,
      pausedAt: null,
      pausedTotalMs: 0,
      elapsedSec: 0,
      sed: 0,
      currentSide: 0,
      announcedSide: 0,
      announcedHalfway: false,
      beachMode: false,
      spf: get().initialSpf,
      spfActive: get().initialSpf > 0,
      spfAppliedAtSec: 0,
      spfWashedOff: false,
      spfAlarmed: false,
      burnAlarmed: false,
      safeSecondsRemaining: SAFE_CAP_SEC,
      lastElapsedSec: 0,
      lastUvChangeSec: 0,
      freshSkin: null,
      child: null,
    }),

  getSyncPayload: () => {
    const s = get();
    if (!s.startedAt) return null;
    return {
      startedAt: s.startedAt,
      plannedMin: s.plannedMin,
      segments: s.segments,
      uvIndex: s.uvIndex,
      spf: s.initialSpf,
      mode: s.mode,
    };
  },
}));

/** Format seconds → m:ss or h:mm:ss. */
export function formatClock(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
