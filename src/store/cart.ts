import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  medId: string;
  pharmacyId: string;
  qty: number;
}

interface CartState {
  items: CartItem[];
  add: (medId: string, pharmacyId: string, qty?: number) => void;
  setQty: (medId: string, pharmacyId: string, qty: number) => void;
  remove: (medId: string, pharmacyId: string) => void;
  clearPharmacy: (pharmacyId: string) => void;
  moveAll: (pharmacyId: string) => void;
}

const same = (a: CartItem, medId: string, pharmacyId: string) => a.medId === medId && a.pharmacyId === pharmacyId;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (medId, pharmacyId, qty = 1) =>
        set((s) => {
          const ex = s.items.find((i) => same(i, medId, pharmacyId));
          if (ex) return { items: s.items.map((i) => (i === ex ? { ...i, qty: i.qty + qty } : i)) };
          return { items: [...s.items, { medId, pharmacyId, qty }] };
        }),
      setQty: (medId, pharmacyId, qty) =>
        set((s) => ({
          items: qty <= 0 ? s.items.filter((i) => !same(i, medId, pharmacyId)) : s.items.map((i) => (same(i, medId, pharmacyId) ? { ...i, qty } : i)),
        })),
      remove: (medId, pharmacyId) => set((s) => ({ items: s.items.filter((i) => !same(i, medId, pharmacyId)) })),
      clearPharmacy: (pharmacyId) => set((s) => ({ items: s.items.filter((i) => i.pharmacyId !== pharmacyId) })),
      moveAll: (pharmacyId) =>
        set((s) => {
          const merged = new Map<string, number>();
          for (const i of s.items) merged.set(i.medId, (merged.get(i.medId) ?? 0) + i.qty);
          return { items: [...merged].map(([medId, qty]) => ({ medId, pharmacyId, qty })) };
        }),
    }),
    { name: 'derman-cart' },
  ),
);
