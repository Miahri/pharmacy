import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Reservation {
  code: string;
  pharmacyId: string;
  items: { medId: string; qty: number; price: number }[];
  total: number;
  name: string;
  phone: string;
  pickup: 'today' | 'tomorrow';
  createdAt: number;
}

interface ResState {
  list: Reservation[];
  add: (r: Reservation) => void;
}

export const useReservations = create<ResState>()(
  persist((set) => ({ list: [], add: (r) => set((s) => ({ list: [r, ...s.list] })) }), { name: 'derman-reservations' }),
);
