import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type SupportedLanguage = 'en' | 'pl';

function getDeviceLanguage(): SupportedLanguage {
  return getLocales()[0]?.languageCode === 'pl' ? 'pl' : 'en';
}

type AppState = {
  ready: boolean;
  language: SupportedLanguage;
  hydrated: boolean;
  completedOnboardingUserIds: string[];
  setReady: (ready: boolean) => void;
  setLanguage: (language: SupportedLanguage) => void;
  setHydrated: (hydrated: boolean) => void;
  completeOnboardingForUser: (userId: string) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ready: true,
      language: getDeviceLanguage(),
      hydrated: false,
      completedOnboardingUserIds: [],
      setReady: (ready) => set({ ready }),
      setLanguage: (language) => set({ language }),
      setHydrated: (hydrated) => set({ hydrated }),
      completeOnboardingForUser: (userId) =>
        set((state) => ({
          completedOnboardingUserIds: state.completedOnboardingUserIds.includes(userId)
            ? state.completedOnboardingUserIds
            : [...state.completedOnboardingUserIds, userId],
        })),
    }),
    {
      name: 'fridge-app-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ ready, language, completedOnboardingUserIds }) => ({
        ready,
        language,
        completedOnboardingUserIds,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
