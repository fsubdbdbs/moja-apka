/**
 * Central haptic engine. The whole app buzzes on interaction (per the brief),
 * but the user can disable it in Settings — a module-level flag gates every call
 * so we avoid a circular import with the settings store.
 */
import * as Haptics from 'expo-haptics';

let enabled = true;

export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

export const haptics = {
  light() {
    if (enabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },
  medium() {
    if (enabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },
  heavy() {
    if (enabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  },
  selection() {
    if (enabled) void Haptics.selectionAsync();
  },
  success() {
    if (enabled)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },
  warning() {
    if (enabled)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  },
  error() {
    if (enabled)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  },
  /** Rising double-tap signature for starting a session — a small "liftoff". */
  sessionStart(): void {
    if (!enabled) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 140);
  },
  /** Success + soft tail for finishing a session — a small celebration. */
  celebrate(): void {
    if (!enabled) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 220);
    setTimeout(() => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 340);
  },
  /**
   * Heavy multi-pulse "flip now" alarm (Module 14). Strong enough to feel while
   * lying face-down with eyes closed. Returns a canceller.
   */
  flipAlarm(): () => void {
    if (!enabled) return () => {};
    const timers: ReturnType<typeof setTimeout>[] = [];
    // 5 heavy pulses ~180ms apart.
    for (let i = 0; i < 5; i++) {
      timers.push(
        setTimeout(() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        }, i * 180)
      );
    }
    return () => timers.forEach(clearTimeout);
  },
};
