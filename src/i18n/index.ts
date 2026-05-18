import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './en';
import de from './de';
import es from './es';
import fr from './fr';
import it from './it';

type TranslationKeys = typeof en;
const translations: Record<string, TranslationKeys> = {en, de, es, fr, it};
let currentLanguage = 'en';

export async function initLanguage(): Promise<void> {
  const saved = await AsyncStorage.getItem('language');
  if (saved && translations[saved]) {
    currentLanguage = saved;
  }
}

export async function setLanguage(lang: string): Promise<void> {
  if (translations[lang]) {
    currentLanguage = lang;
    await AsyncStorage.setItem('language', lang);
  }
}

export function t(path: string): string {
  const keys = path.split('.');
  let result: any = translations[currentLanguage] || en;
  for (const key of keys) {
    result = result?.[key];
    if (result === undefined) {
      // Fallback to English
      let fallback: any = en;
      for (const k of keys) {
        fallback = fallback?.[k];
      }
      return fallback || path;
    }
  }
  return result;
}

export function getCurrentLanguage(): string {
  return currentLanguage;
}

export function getAvailableLanguages(): string[] {
  return Object.keys(translations);
}
