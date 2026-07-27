import { addToast } from "@heroui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createClient } from "@/lib/supabase/client";
import { getStoreDisplayName } from "@/lib/utils/store-display";
import type { OrderWithRelations } from "@/types/order";

// TYPES

type CustomerOrderInput = {
  order_id: string;
  store_id: string;
  name: string;
  phone: string;
  delivery_address?: string;
  location_url?: string;
  greeting_card_enabled?: string;
  greeting_card_message?: string;
  promo_code?: string;
  promo_discount?: number;
  payment_method_id?: string;
  event_at?: string;
  bouquet_description?: string;
  special_request?: string | null;
};

// QUERIES

/**
 * Get customer with orders by store ID (for admin view)
 */
export function useStoreCustomers(storeId: string | null) {
  return useQuery({
    queryKey: ["customers", "store", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("store_id", storeId)
        .order("name", { ascending: true });

      if (error) throw new Error(error.message);
      return data || [];
    },
    enabled: !!storeId,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Get customer by phone number for store
 */
export function useCustomerByPhone(
  storeId: string | null,
  phone: string | null,
) {
  return useQuery({
    queryKey: ["customers", "by-phone", storeId, phone],
    queryFn: async () => {
      if (!storeId || !phone) return null;

      const supabase = createClient();
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("store_id", storeId)
        .eq("phone", phone)
        .maybeSingle();

      if (error) throw new Error(error.message);
      return data;
    },
    enabled: !!storeId && !!phone,
    staleTime: 2 * 60 * 1000,
  });
}

// MUTATIONS

/**
 * Create or update customer
 */
export function useUpsertCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      store_id: string;
      name: string;
      phone: string;
      notes?: string | null;
    }) => {
      const supabase = createClient();

      // Check if customer exists
      const { data: existingCustomer } = await supabase
        .from("customers")
        .select("id")
        .eq("store_id", input.store_id)
        .eq("phone", input.phone)
        .maybeSingle();

      if (existingCustomer) {
        // Update existing
        const { data, error } = await supabase
          .from("customers")
          .update({ name: input.name, notes: input.notes })
          .eq("id", existingCustomer.id)
          .select()
          .single();

        if (error) throw new Error(error.message);
        return data;
      } else {
        // Create new
        const { data, error } = await supabase
          .from("customers")
          .insert({
            store_id: input.store_id,
            name: input.name,
            phone: input.phone,
            notes: input.notes,
          })
          .select()
          .single();

        if (error) throw new Error(error.message);
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (error: Error) => {
      console.error("Gagal upsert customer:", error.message);
    },
  });
}

/**
 * Parse Google Maps URL to extract coordinates
 */
const parseLocationUrl = (
  locationUrl?: string,
): { latitude: number | null; longitude: number | null } => {
  if (!locationUrl) return { latitude: null, longitude: null };

  const googleMapsRegex = /maps\?q=(-?\d+\.?\d*),(-?\d+\.?\d*)/;
  const match = locationUrl.match(googleMapsRegex);

  if (match && match[1] && match[2]) {
    return {
      latitude: parseFloat(match[1]),
      longitude: parseFloat(match[2]),
    };
  }

  return { latitude: null, longitude: null };
};

/**
 * Update order dengan customer data
 */
const updateOrderWithCustomerData = async (
  input: CustomerOrderInput,
): Promise<void> => {
  const supabase = createClient();

  const { latitude, longitude } = parseLocationUrl(input.location_url);

  const { error: deliveryError } = await supabase
    .from("order_deliveries")
    .upsert(
      {
        order_id: input.order_id,
        recipient_name: input.name,
        recipient_phone: input.phone,
        delivery_address: input.delivery_address || null,
        delivery_latitude: latitude,
        delivery_longitude: longitude,
      },
      { onConflict: "order_id" },
    );

  if (deliveryError) {
    throw new Error("Gagal mengupdate data pengiriman pesanan");
  }

  const { error } = await supabase
    .from("orders")
    .update({
      event_at: input.event_at || null,
      greeting_card_enabled: input.greeting_card_enabled === "true",
      greeting_card_message: input.greeting_card_message || null,
      promo_code: input.promo_code || null,
      promo_discount: input.promo_discount || 0,
      payment_method_id: input.payment_method_id || null,
      bouquet_description: input.bouquet_description || undefined,
      special_request: input.special_request || null,
    })
    .eq("id", input.order_id);

  if (error) {
    throw new Error("Gagal mengupdate data pesanan");
  }
};

/**
 * Submit customer order (update order + create/update customer)
 */
export const useSubmitCustomerOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CustomerOrderInput) => {
      // First, upsert customer
      const supabase = createClient();

      const { data: existingCustomer } = await supabase
        .from("customers")
        .select("id")
        .eq("store_id", input.store_id)
        .eq("phone", input.phone)
        .maybeSingle();

      if (existingCustomer) {
        const { error } = await supabase
          .from("customers")
          .update({ name: input.name })
          .eq("id", existingCustomer.id);

        if (error) {
          console.error("Gagal mengupdate data pelanggan:", error);
        }
      } else {
        const { error } = await supabase.from("customers").insert({
          store_id: input.store_id,
          name: input.name,
          phone: input.phone,
        });

        if (error) {
          console.error("Gagal membuat data pelanggan:", error);
        }
      }

      // Then update order
      await updateOrderWithCustomerData(input);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["orders", "public-token", variables.order_id],
      });
      queryClient.invalidateQueries({
        queryKey: ["orders", variables.order_id],
      });

      addToast({
        title: "Pesanan berhasil dikirim",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Gagal mengirim pesanan",
        description: error.message,
        color: "danger",
      });
    },
  });
};

/**
 * Get order by public token (customer-facing form)
 */
export const useGetOrderByPublicToken = (publicToken: string | null) => {
  const supabase = createClient();

  return useQuery<OrderWithRelations>({
    queryKey: publicToken
      ? ["orders", "public-token", publicToken]
      : ["order", "null"],
    queryFn: async () => {
      if (!publicToken || publicToken.trim() === "") {
        throw new Error("Token pesanan tidak diberikan");
      }

      if (!/^[a-f0-9]{32}$/.test(publicToken.trim())) {
        throw new Error("Token pesanan tidak valid");
      }

      const { data, error } = await supabase
        .from("orders")
        .select(
          `
            id,
            store_id,
            public_token,
            status,
            order_date,
            special_request,
            bouquet_description,
            orderer_name,
            orderer_phone,
            event_at,
            greeting_card_enabled,
            greeting_card_message,
            payment_method_id,
            promo_discount,
            selling_price,
            order_deliveries(
              recipient_name,
              recipient_phone,
              delivery_address,
              delivery_latitude,
              delivery_longitude,
              shipping_cost
            ),
            order_media(
              id,
              type,
              file_path,
              source,
              created_at
            ),
            payment_method:payment_methods(
              id,
              type,
              name,
              account_identifier,
              account_holder
            ),
            store:stores(
              id,
              name,
              slug
            ),
            customer:customers(
              id,
              name,
              phone
            )
          `,
        )
        .eq("public_token", publicToken)
        .single();

      if (error || !data) {
        throw new Error("Gagal mengambil data pesanan");
      }

      if (data?.store && Array.isArray(data.store)) {
        const store = data.store[0];
        if (store) {
          store.name = getStoreDisplayName(store.slug, store.name);
          data.store = store as any;
        }
      } else if (data?.store) {
        const store = data.store as any;
        store.name = getStoreDisplayName(store.slug, store.name);
      }
      return data as unknown as OrderWithRelations;
    },
    enabled: !!publicToken,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};
