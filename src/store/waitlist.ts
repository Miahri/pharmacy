import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Offer } from '@/types';

export interface Subscription {
  id: string;
  medId: string;
  cityId: string;
  pharmacyId: string | null;
  maxPrice: number | null;
  channel: 'push' | 'sms';
  createdAt: number;
  status: 'waiting' | 'arrived';
  arrived?: { pharmacyId: string; price: number; at: number };
}

export interface Notification {
  id: string;
  kind: 'arrived';
  medId: string;
  pharmacyId: string;
  price: number;
  at: number;
  read: boolean;
}

interface WaitState {
  subs: Subscription[];
  /** Demo: stock that "arrived" after subscription; merged into static inventory. */
  restock: Offer[];
  notifications: Notification[];
  subscribe: (s: Omit<Subscription, 'id' | 'createdAt' | 'status'>) => void;
  unsubscribe: (id: string) => void;
  arrive: (subId: string, offer: Offer) => void;
  markAllRead: () => void;
}

export const useWaitlist = create<WaitState>()(
  persist(
    (set) => ({
      subs: [],
      restock: [],
      notifications: [],
      subscribe: (s) =>
        set((st) => ({
          subs: [{ ...s, id: crypto.randomUUID(), createdAt: Date.now(), status: 'waiting' }, ...st.subs.filter((x) => !(x.medId === s.medId && x.cityId === s.cityId))],
        })),
      unsubscribe: (id) => set((st) => ({ subs: st.subs.filter((x) => x.id !== id) })),
      arrive: (subId, offer) =>
        set((st) => ({
          subs: st.subs.map((x) =>
            x.id === subId ? { ...x, status: 'arrived', arrived: { pharmacyId: offer.pharmacyId, price: offer.price, at: Date.now() } } : x,
          ),
          restock: [...st.restock.filter((o) => !(o.medId === offer.medId && o.pharmacyId === offer.pharmacyId)), offer],
          notifications: [
            { id: crypto.randomUUID(), kind: 'arrived', medId: offer.medId, pharmacyId: offer.pharmacyId, price: offer.price, at: Date.now(), read: false },
            ...st.notifications,
          ],
        })),
      markAllRead: () => set((st) => ({ notifications: st.notifications.map((n) => ({ ...n, read: true })) })),
    }),
    { name: 'derman-waitlist' },
  ),
);
