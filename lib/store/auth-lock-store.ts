import { create } from "zustand";

interface AuthLockStore {
  isUnlocked: boolean;
  unlock: () => void;
  lock: () => void;
}

export const useAuthLockStore = create<AuthLockStore>((set) => ({
  isUnlocked: false,
  unlock: () => set({ isUnlocked: true }),
  lock: () => set({ isUnlocked: false }),
}));
