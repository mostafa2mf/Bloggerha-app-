// Language store using Zustand

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager, Platform } from 'react-native';
import type { Language, TranslationKey } from '@/i18n';
import { translations, isRTL } from '@/i18n';

interface LanguageState {
  language: Language;
  isRTL: boolean;
}

interface LanguageActions {
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

type LanguageStore = LanguageState & LanguageActions;

export const useLanguageStore = create<LanguageStore>()(
  persist(
    (set, get) => ({
      language: 'fa',
      isRTL: true,

      setLanguage: (lang: Language) => {
        const rtl = isRTL(lang);
        
        // Update RTL setting (only on native platforms)
        if (Platform.OS !== 'web' && I18nManager.isRTL !== rtl) {
          I18nManager.allowRTL(rtl);
          I18nManager.forceRTL(rtl);
          // Note: App needs to reload for RTL changes to take effect
        }
        
        set({ language: lang, isRTL: rtl });
      },

      t: (key: TranslationKey) => {
        const { language } = get();
        return translations[language][key] || translations['en'][key] || key;
      },
    }),
    {
      name: 'bloggerha-language',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ language: state.language, isRTL: state.isRTL }),
    }
  )
);

// Hook for using translations
export const useTranslation = () => {
  const { language, isRTL, t, setLanguage } = useLanguageStore();
  return { language, isRTL, t, setLanguage };
};
