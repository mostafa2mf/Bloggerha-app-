// Draft store for form persistence

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BloggerSignupData, BusinessSignupData } from '@/types';

interface DraftState {
  bloggerDraft: Partial<BloggerSignupData> | null;
  businessDraft: Partial<BusinessSignupData> | null;
}

interface DraftActions {
  saveBloggerDraft: (data: Partial<BloggerSignupData>) => void;
  saveBusinessDraft: (data: Partial<BusinessSignupData>) => void;
  clearBloggerDraft: () => void;
  clearBusinessDraft: () => void;
  clearAllDrafts: () => void;
}

type DraftStore = DraftState & DraftActions;

export const useDraftStore = create<DraftStore>()(
  persist(
    (set) => ({
      bloggerDraft: null,
      businessDraft: null,

      saveBloggerDraft: (data) => {
        set({ bloggerDraft: data });
      },

      saveBusinessDraft: (data) => {
        set({ businessDraft: data });
      },

      clearBloggerDraft: () => {
        set({ bloggerDraft: null });
      },

      clearBusinessDraft: () => {
        set({ businessDraft: null });
      },

      clearAllDrafts: () => {
        set({ bloggerDraft: null, businessDraft: null });
      },
    }),
    {
      name: 'bloggerha-drafts',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
