/**
 * i18n (Module 6). Detects the device language via expo-localization, falls back
 * to English, and persists an explicit override in settings. Currently ships
 * English + Polish.
 */
import { setDefaultOptions } from 'date-fns';
import { enUS, pl as plDate } from 'date-fns/locale';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { kv, StorageKeys } from '@/lib/storage/kv';
import en from './locales/en.json';
import pl from './locales/pl.json';

export const SUPPORTED_LANGUAGES = ['en', 'pl'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** Keep date-fns formatting (weekday/month names) in the app's language. */
function applyDateLocale(lang: Language): void {
  setDefaultOptions({ locale: lang === 'pl' ? plDate : enUS });
}

const resources = {
  en: { translation: en },
  pl: { translation: pl },
} as const;

function detectLanguage(): Language {
  const settings = kv.getObject<{ language?: Language }>(StorageKeys.settings);
  if (settings?.language && SUPPORTED_LANGUAGES.includes(settings.language)) {
    return settings.language;
  }
  const device = getLocales()[0]?.languageCode;
  return device && SUPPORTED_LANGUAGES.includes(device as Language)
    ? (device as Language)
    : 'en';
}

const initialLang = detectLanguage();
applyDateLocale(initialLang);

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: initialLang,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

export function setLanguage(lang: Language): void {
  void i18n.changeLanguage(lang);
  applyDateLocale(lang);
}

export default i18n;
