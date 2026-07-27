import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CustomerOrderStoreData {
  recipient_name: string;
  recipient_phone: string;
  event_at: string;
  location_url: string;
  delivery_address: string;
  greeting_card_enabled: string;
  greeting_card_message: string;
  payment_method_id: string;
  bouquet_description: string;
  special_request: string;
}

interface OrderFormState {
  currentStep: number;
  formData: CustomerOrderStoreData;
  hasHydrated: boolean;
  setCurrentStep: (step: number) => void;
  setFormData: (data: Partial<CustomerOrderStoreData>) => void;
  resetForm: () => void;
  hydrateForm: (data: Partial<CustomerOrderStoreData>) => void;
  setHasHydrated: (state: boolean) => void;
}

const defaultFormData: CustomerOrderStoreData = {
  recipient_name: "",
  recipient_phone: "",
  event_at: "",
  location_url: "",
  delivery_address: "",
  greeting_card_enabled: "",
  greeting_card_message: "",
  payment_method_id: "",
  bouquet_description: "",
  special_request: "",
};

export const useOrderFormStore = create<OrderFormState>()(
  persist(
    (set) => ({
      currentStep: 1,
      formData: defaultFormData,
      hasHydrated: false,
      setCurrentStep: (step) => set({ currentStep: step }),
      setFormData: (data) =>
        set((state) => ({
          formData: { ...state.formData, ...data },
        })),
      resetForm: () =>
        set({
          currentStep: 1,
          formData: defaultFormData,
        }),
      hydrateForm: (data) =>
        set((state) => ({
          formData: { ...state.formData, ...data },
        })),
      setHasHydrated: (state) => set({ hasHydrated: state }),
    }),
    {
      name: "bouquet-order-form-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentStep: state.currentStep,
        formData: state.formData,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
