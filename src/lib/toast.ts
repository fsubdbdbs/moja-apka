/** Tiny global toast (used by Health sync + anywhere a transient confirm helps). */
import { create } from 'zustand';

import type { IconName } from '@/components/ui';

interface ToastState {
  id: number;
  message: string | null;
  icon: IconName;
  show: (message: string, icon?: IconName) => void;
  hide: () => void;
}

export const useToast = create<ToastState>((set) => ({
  id: 0,
  message: null,
  icon: 'checkmark-circle',
  show: (message, icon = 'checkmark-circle') =>
    set((s) => ({ message, icon, id: s.id + 1 })),
  hide: () => set({ message: null }),
}));

export function toast(message: string, icon?: IconName): void {
  useToast.getState().show(message, icon);
}
