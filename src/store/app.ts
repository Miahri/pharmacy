import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '@/types';

interface AppState {
  lang: Lang;
  cityId: string;
  userLoc: { lat: number; lng: number } | null;
  recentSearches: string[];
  recentViewed: string[];
  setLang: (l: Lang) => void;
  setCity: (id: string) => void;
  setUserLoc: (loc: { lat: number; lng: number } | null) => void;
  pushSearch: (q: string) => void;
  clearSearches: () => void;
  pushViewed: (medId: string) => void;
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      lang: 'ru',
      cityId: 'ashgabat',
      userLoc: null,
      recentSearches: [],
      recentViewed: [],
      setLang: (lang) => set({ lang }),
      setCity: (cityId) => set({ cityId, userLoc: null }),
      setUserLoc: (userLoc) => set({ userLoc }),
      pushSearch: (q) =>
        set((s) => {
          const v = q.trim();
          if (!v) return s;
          return { recentSearches: [v, ...s.recentSearches.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 6) };
        }),
      clearSearches: () => set({ recentSearches: [] }),
      pushViewed: (id) => set((s) => ({ recentViewed: [id, ...s.recentViewed.filter((x) => x !== id)].slice(0, 12) })),
    }),
    { name: 'derman-app' },
  ),
);
