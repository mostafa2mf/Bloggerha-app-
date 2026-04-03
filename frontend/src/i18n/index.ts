// Internationalization module

import { en, TranslationKey } from './en';
import { fa } from './fa';

export type Language = 'en' | 'fa';
export type { TranslationKey };

export const translations = {
  en,
  fa,
} as const;

export const getTranslation = (lang: Language, key: TranslationKey): string => {
  return translations[lang][key] || translations['en'][key] || key;
};

export const isRTL = (lang: Language): boolean => lang === 'fa';

export { en, fa };
