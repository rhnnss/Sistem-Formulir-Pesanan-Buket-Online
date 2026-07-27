import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import { ensureValidEncoding } from "@/lib/utils/string";

export interface TemplateSettings {
  invoiceMessage: string;
  proofMessage: string;
  shippingMessage: string;
  shareLinkMessage: string;
}

interface SettingsStore {
  templates: TemplateSettings;
  updateTemplate: (key: keyof TemplateSettings, value: string) => void;
  resetTemplates: () => void;
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

const defaultTemplates: TemplateSettings = {
  invoiceMessage:
    "Halo kak #customer-name, berikut invoice pesanannya ya. Silakan paste gambar yang sudah di-copy. Terima kasih!",
  proofMessage:
    "Halo kak #customer-name, pesanan kakak sudah selesai diproses. Berikut fotonya ya. Terima kasih sudah memesan!",
  shippingMessage:
    "Halo kak #customer-name, pesanan kakak sedang dalam pengiriman. Mohon ditunggu ya!",
  shareLinkMessage:
    "Halo kak #customer-name, berikut link untuk memantau status pesanan kakak: #order-link",
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      templates: defaultTemplates,
      updateTemplate: (key, value) => {
        // Sanitize input to ensure emojis are valid
        const validValue = ensureValidEncoding(value);
        set((state) => ({
          templates: { ...state.templates, [key]: validValue },
        }));
      },
      resetTemplates: () => set({ templates: defaultTemplates }),
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),
    }),
    {
      name: "bouquet-settings-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
