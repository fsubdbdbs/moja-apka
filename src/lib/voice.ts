/**
 * Voice prompts (Module 15). Hands-free TTS via expo-speech. Phrases are i18n
 * keys so the app speaks in the user's language, and can be disabled in Settings.
 */
import * as Speech from 'expo-speech';

import i18n from '@/lib/i18n';

let enabled = true;

export function setVoiceEnabled(value: boolean): void {
  enabled = value;
  if (!value) void Speech.stop();
}

function langTag(): string {
  return i18n.language === 'pl' ? 'pl-PL' : 'en-US';
}

export const voice = {
  /** Speak a translated phrase by i18n key. */
  say(key: string): void {
    if (!enabled) return;
    void Speech.stop();
    Speech.speak(i18n.t(key), { language: langTag(), rate: 0.96, pitch: 1.0 });
  },
  stop(): void {
    void Speech.stop();
  },
};
