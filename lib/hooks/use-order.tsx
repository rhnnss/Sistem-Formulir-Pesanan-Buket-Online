import { addToast } from "@heroui/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { compressToWebP } from "@/lib/utils/image-compress";

type OrderInput = {
  store_id: string;
  bouquet_description?: string | null;
  special_request?: string | null;
  selling_price: number;
  estimated_cost: number;
  profit: number;
  orderer_name: string;
  orderer_phone: string;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  delivery_address?: string | null;
  event_at?: string | null;
  customer_id?: string | null;
  shipping_cost?: number;
};

type OrderWithMediaInput = OrderInput & {
  referenceImageFile?: File | null;
  compressImage?: (file: File) => Promise<File>;
};

type OrderResult = {
  id: string;
  public_token: string;
};

// Re-export compressToWebP as compressImage for backward compatibility
export const compressImage = compressToWebP;

const uploadReferenceImage = async (
  storeId: string,
  orderId: string,
  file: File,
): Promise<string> => {
  const { createClient } = await import("../supabase/client");
  const supabase = createClient();

  const fileExt = file.type.split("/")[1];
  const fileName = `${storeId}/orders/${orderId}/${crypto.randomUUID()}.${fileExt}`;

  const { error } = await supabase.storage
    .from("order-media")
    .upload(fileName, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error("Gagal upload gambar: " + error.message);
  }

  return fileName;
};

const deleteReferenceImage = async (imagePath: string): Promise<void> => {
  const { createClient } = await import("../supabase/client");
  const supabase = createClient();

  const { error } = await supabase.storage
    .from("order-media")
    .remove([imagePath]);

  if (error) {
    throw new Error("Gagal menghapus gambar: " + error.message);
  }
};

const createOrder = async (input: OrderInput): Promise<OrderResult> => {
  const { createClient } = await import("../supabase/client");
  const supabase = createClient();

  // First, upsert customer (Orderer)
  let customerId = input.customer_id;

  if (!customerId) {
    const { data: existingCustomer } = await supabase
      .from("customers")
      .select("id")
      .eq("store_id", input.store_id)
      .eq("phone", input.orderer_phone)
      .maybeSingle();

    if (existingCustomer) {
      await supabase
        .from("customers")
        .update({ name: input.orderer_name })
        .eq("id", existingCustomer.id);
      customerId = existingCustomer.id;
    } else {
      const { data: newCustomer, error: insertError } = await supabase
        .from("customers")
        .insert({
          store_id: input.store_id,
          name: input.orderer_name,
          phone: input.orderer_phone,
        })
        .select("id")
        .single();

      if (!insertError && newCustomer) {
        customerId = newCustomer.id;
      }
    }
  }

  const orderId = crypto.randomUUID();

  const { data, error } = await supabase
    .from("orders")
    .insert({
      id: orderId,
      store_id: input.store_id,
      customer_id: customerId || null,
      order_date: new Date().toISOString(),
      status: "pending",
      selling_price: input.selling_price,
      estimated_cost: input.estimated_cost,
      profit: input.profit,
      bouquet_description: input.bouquet_description,
      special_request: input.special_request || null,
      orderer_name: input.orderer_name,
      orderer_phone: input.orderer_phone,
      event_at: input.event_at || null,
    })
    .select("id, public_token")
    .single();

  if (error || !data) {
    throw new Error("Gagal membuat order: " + error?.message);
  }

  // Insert to order_deliveries
  const { error: deliveryError } = await supabase
    .from("order_deliveries")
    .insert({
      order_id: data.id,
      recipient_name: input.recipient_name || null,
      recipient_phone: input.recipient_phone || null,
      delivery_address: input.delivery_address || null,
      shipping_cost: input.shipping_cost || 0,
    });

  if (deliveryError) {
    console.error("Failed to insert order_deliveries:", deliveryError);
  }
  return data;
};

const createOrderMedia = async (
  orderId: string,
  imagePath: string,
): Promise<void> => {
  const { createClient } = await import("../supabase/client");
  const supabase = createClient();

  const { error } = await supabase.from("order_media").insert({
    order_id: orderId,
    type: "REFERENCE",
    file_path: imagePath,
    source: "UPLOAD",
  });

  if (error) {
    console.error("Failed to create order media record:", error);
  }
};

const createOrderWithMedia = async (
  input: OrderWithMediaInput,
): Promise<OrderResult> => {
  let uploadedImagePath: string | null = null;

  try {
    if (input.referenceImageFile) {
      const orderId = crypto.randomUUID();
      const fileToUpload = input.compressImage
        ? await input.compressImage(input.referenceImageFile)
        : input.referenceImageFile;

      uploadedImagePath = await uploadReferenceImage(
        input.store_id,
        orderId,
        fileToUpload,
      );
    }

    const order = await createOrder(input);

    if (uploadedImagePath) {
      await createOrderMedia(order.id, uploadedImagePath);
    }

    return order;
  } catch (error) {
    if (uploadedImagePath) {
      try {
        await deleteReferenceImage(uploadedImagePath);
      } catch (cleanupError) {
        console.error("Failed to clean up uploaded image:", cleanupError);
      }
    }
    throw error;
  }
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: OrderWithMediaInput) => createOrderWithMedia(input),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({
        queryKey: ["orders", "store", variables.store_id],
      });

      addToast({
        title: "Pesanan dibuat",
        color: "success",
      });
    },
    onError: (error: Error) => {
      addToast({
        title: "Pesanan gagal dibuat",
        description: error.message,
        color: "danger",
      });
    },
  });
};

export const useCompressImage = () => {
  return useMutation({
    mutationFn: (file: File) => compressImage(file),
  });
};
