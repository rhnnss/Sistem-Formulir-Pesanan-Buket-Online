import { addToast } from "@heroui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";

// TYPES

type CreatePaymentMethodInput = {
  storeId: string;
  name: string;
  type: "bank_transfer" | "ewallet" | "qris" | "cash" | "other";
  accountNumber?: string;
  accountName?: string;
  icon?: string;
  displayOrder?: number;
};

type UpdatePaymentMethodInput = {
  id: string;
  name?: string;
  type?: "bank_transfer" | "ewallet" | "qris" | "cash" | "other";
  accountNumber?: string;
  accountName?: string;
  icon?: string;
  isActive?: boolean;
  displayOrder?: number;
};

type PaymentMethod = {
  id: string;
  store_id: string;
  name: string;
  type: "bank_transfer" | "ewallet" | "qris" | "cash" | "other";
  account_number: string | null;
  account_name: string | null;
  icon: string | null;
  is_active: boolean;
  position: number;
  created_at: string;
  updated_at: string;
};

// QUERIES

/**
 * Get all payment methods for a store (admin view)
 */
export function usePaymentMethods(storeId: string | null) {
  return useQuery({
    queryKey: ["payment-methods", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("payment_methods")
        .select("*")
        .eq("store_id", storeId)
        .order("position", { ascending: true });

      if (error) throw new Error(error.message);
      return data || [];
    },
    enabled: !!storeId,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Get active payment methods for a store
 */
export function useActivePaymentMethods(storeId: string | null) {
  return useQuery({
    queryKey: ["payment-methods", "active", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("payment_methods")
        .select("*")
        .eq("store_id", storeId)
        .eq("is_active", true)
        .order("position", { ascending: true });

      if (error) throw new Error(error.message);
      return data || [];
    },
    enabled: !!storeId,
    staleTime: 0,
  });
}

// MUTATIONS

/**
 * Create a new payment method
 */
export function useCreatePaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreatePaymentMethodInput) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("payment_methods")
        .insert({
          store_id: input.storeId,
          name: input.name,
          type: input.type,
          account_number: input.accountNumber || null,
          account_name: input.accountName || null,
          icon: input.icon || null,
          position: input.displayOrder || 0,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      addToast({
        title: "Metode pembayaran berhasil ditambahkan",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal menambahkan metode pembayaran",
        description: error.message,
        color: "danger",
      });
    },
  });
}

/**
 * Update a payment method
 */
export function useUpdatePaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdatePaymentMethodInput) => {
      const supabase = createClient();

      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.type !== undefined) updateData.type = input.type;
      if (input.accountNumber !== undefined)
        updateData.account_number = input.accountNumber;
      if (input.accountName !== undefined)
        updateData.account_name = input.accountName;
      if (input.icon !== undefined) updateData.icon = input.icon;
      if (input.isActive !== undefined) updateData.is_active = input.isActive;
      if (input.displayOrder !== undefined)
        updateData.position = input.displayOrder;

      const { data, error } = await supabase
        .from("payment_methods")
        .update(updateData)
        .eq("id", input.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      addToast({
        title: "Metode pembayaran sudah diubah",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengubah metode pembayaran",
        description: error.message,
        color: "danger",
      });
    },
  });
}

/**
 * Delete a payment method
 */
export function useDeletePaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("payment_methods")
        .delete()
        .eq("id", id);

      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      addToast({
        title: "Metode pembayaran sudah dihapus",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Tidak berhasil menghapus metode pembayaran",
        description: error.message,
        color: "danger",
      });
    },
  });
}

/**
 * Toggle payment method active status
 */
export function useTogglePaymentMethodStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("payment_methods")
        .update({ is_active: isActive })
        .eq("id", id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengubah status metode pembayaran",
        description: error.message,
        color: "danger",
      });
    },
  });
}

/**
 * Reorder payment methods
 */
export function useReorderPaymentMethods() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      storeId: string;
      paymentMethodIds: string[];
    }) => {
      const supabase = createClient();
      const updates = input.paymentMethodIds.map((id, index) =>
        supabase
          .from("payment_methods")
          .update({ position: index })
          .eq("id", id),
      );
      await Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengubah urutan metode pembayaran",
        description: error.message,
        color: "danger",
      });
    },
  });
}
