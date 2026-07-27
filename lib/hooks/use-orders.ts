import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";
import type { Order, OrderWithRelations } from "@/types/order";

// QUERIES

/**
 * Get order by ID
 */
export function useOrderById(orderId: string | null) {
  return useQuery({
    queryKey: ["orders", "by-id", orderId || ""],
    queryFn: async () => {
      if (!orderId) throw new Error("Order ID is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();

      if (error) throw new Error(error.message);
      return data as Order | null;
    },
    enabled: !!orderId,
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Get all orders for a store
 */
export function useStoreOrders(storeId: string | null) {
  return useQuery({
    queryKey: ["orders", "store", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false });

      if (error) throw new Error(error.message);
      return (data || []) as Order[];
    },
    enabled: !!storeId,
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Get order by public token (for customer-facing links)
 */
export function useOrderByPublicToken(publicToken: string | null) {
  return useQuery({
    queryKey: ["orders", "public-token", publicToken || ""],
    queryFn: async () => {
      if (!publicToken) throw new Error("Public token is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          customer:customers(*),
          payment_method:payment_methods(*),
          order_media(*)
        `,
        )
        .eq("public_token", publicToken)
        .single();

      if (error) throw new Error(error.message);
      return data as OrderWithRelations | null;
    },
    enabled: !!publicToken,
    staleTime: 0,
    gcTime: 0,
  });
}

/**
 * Get payment methods for a store
 */
export function useGetPaymentMethods(storeId: string | null) {
  return useQuery({
    queryKey: ["payment-methods", storeId || ""],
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
    staleTime: 5 * 60 * 1000,
  });
}

// MUTATIONS

type CreateOrderPayload = {
  store_id: string;
  customer_id?: string | null;
  order_date: string;
  selling_price: number;
  estimated_cost: number;
  profit: number;
  special_request?: string | null;
  bouquet_description?: string | null;
  greeting_card_enabled?: boolean;
  status?: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";
  orderer_name?: string | null;
  orderer_phone?: string | null;
};

/**
 * Create a new order
 */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newOrder: CreateOrderPayload) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("orders")
        .insert(newOrder)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error: Error) => {
      console.error("Gagal buat order:", error.message);
    },
  });
}

type UpdateOrderPayload = Partial<
  Omit<Order, "id" | "created_at" | "updated_at">
>;

/**
 * Update an order
 */
export function useUpdateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      updates,
    }: {
      orderId: string;
      updates: UpdateOrderPayload;
    }) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("orders")
        .update(updates)
        .eq("id", orderId)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({
        queryKey: ["orders", "by-id", data?.id],
      });
    },
    onError: (error: Error) => {
      console.error("Gagal update order:", error.message);
    },
  });
}

/**
 * Update order status
 */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: string;
      status: string;
    }) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({
        queryKey: ["orders", "by-id", variables.orderId],
      });
    },
    onError: (error: Error) => {
      console.error("Gagal update status order:", error.message);
    },
  });
}
