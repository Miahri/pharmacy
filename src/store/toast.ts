import { create } from 'zustand';

export interface Toast {
  id: number;
  text: string;
  tone: 'ok' | 'info';
  action?: { label: string; href: string };
}

interface ToastState {
  toasts: Toast[];
  push: (text: string, opts?: { tone?: Toast['tone']; action?: Toast['action'] }) => void;
  dismiss: (id: number) => void;
}

let seq = 1;
export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  push: (text, opts) => {
    const id = seq++;
    set({ toasts: [...get().toasts.slice(-2), { id, text, tone: opts?.tone ?? 'ok', action: opts?.action }] });
    setTimeout(() => get().dismiss(id), 3500);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
