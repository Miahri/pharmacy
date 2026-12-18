import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FavState {
  meds: string[];
  pharmacies: string[];
  toggleMed: (id: string) => boolean;
  togglePharmacy: (id: string) => boolean;
}

export const useFav = create<FavState>()(
  persist(
    (set, get) => ({
      meds: [],
      pharmacies: [],
      toggleMed: (id) => {
        const has = get().meds.includes(id);
        set({ meds: has ? get().meds.filter((x) => x !== id) : [id, ...get().meds] });
        return !has;
      },
      togglePharmacy: (id) => {
        const has = get().pharmacies.includes(id);
        set({ pharmacies: has ? get().pharmacies.filter((x) => x !== id) : [id, ...get().pharmacies] });
        return !has;
      },
    }),
    { name: 'derman-fav' },
  ),
);
