import { createClient } from "@/lib/supabase/client";

// Parse latitude and longitude from Google Maps URL
function parseLatLongFromUrl(url: string): {
  latitude: number | null;
  longitude: number | null;
  error?: string;
} {
  try {
    if (!url || !url.trim()) {
      return { latitude: null, longitude: null };
    }

    // Format: https://www.google.com/maps?q=latitude,longitude
    const match = url.match(/q=([-\d.]+),([-\d.]+)/);
    if (match) {
      const lat = parseFloat(match[1]);
      const lon = parseFloat(match[2]);

      // Validate latitude range (-90 to 90) and longitude range (-180 to 180)
      if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        return {
          latitude: lat,
          longitude: lon,
        };
      }

      return {
        latitude: null,
        longitude: null,
        error: "Koordinat tidak valid",
      };
    }
  } catch (error) {
    console.error("Error parsing location URL:", error);
  }
  return { latitude: null, longitude: null };
}

// Validate promo code and calculate discount
export function validatePromoCode(code: string | undefined): {
  isValid: boolean;
  discount: number;
  message: string;
} {
  if (!code || code.trim() === "") {
    return { isValid: false, discount: 0, message: "" };
  }

  const normalizedCode = code.trim().toLowerCase();
  const validCodes: Record<string, number> = {
    hemat10: 0.1,
    diskon10: 0.1,
    // Add more codes as needed
  };

  if (validCodes[normalizedCode]) {
    return {
      isValid: true,
      discount: validCodes[normalizedCode],
      message: `Kode promo "${code}" berhasil diterapkan (diskon ${(validCodes[normalizedCode] * 100).toFixed(0)}%)`,
    };
  }

  return {
    isValid: false,
    discount: 0,
    message: `Kode promo "${code}" tidak valid atau sudah kadaluarsa`,
  };
}

export interface CreateCustomerOrderInput {
  store_id: string;
  customer_name: string;
  customer_phone: string;
  event_at: string; // ISO timestamp string
  delivery_address: string;
  location_url?: string;
  greeting_card_enabled?: string; // "on" | ""
  greeting_card_message?: string;
  promo_code?: string;
  payment_method_id: string; // For now, stores temporary method type
  selling_price: number;
  estimated_cost?: number;
  profit?: number;
  special_request?: string;
  bouquet_description?: string;
}

export interface UpdateCustomerOrderInput extends CreateCustomerOrderInput {
  order_id: string;
}

// Validate input before creating order
function validateCreateOrderInput(input: CreateCustomerOrderInput): {
  valid: boolean;
  error?: string;
} {
  // Validate required fields
  if (!input.store_id || input.store_id.trim() === "") {
    return { valid: false, error: "Toko tidak valid" };
  }

  if (!input.customer_name || input.customer_name.trim() === "") {
    return { valid: false, error: "Nama pemesan tidak valid" };
  }

  if (!input.customer_phone || input.customer_phone.trim() === "") {
    return { valid: false, error: "Nomor WhatsApp tidak valid" };
  }

  if (!input.event_at || input.event_at.trim() === "") {
    return { valid: false, error: "Tanggal dan waktu pengiriman tidak valid" };
  }

  if (!input.delivery_address || input.delivery_address.trim() === "") {
    return { valid: false, error: "Alamat pengiriman tidak valid" };
  }

  if (!input.payment_method_id || input.payment_method_id.trim() === "") {
    return { valid: false, error: "Metode pembayaran tidak valid" };
  }

  // Validate numeric fields
  if (typeof input.selling_price !== "number" || input.selling_price < 0) {
    return { valid: false, error: "Harga tidak valid" };
  }

  if (
    input.greeting_card_enabled === "on" &&
    !input.greeting_card_message?.trim()
  ) {
    return { valid: false, error: "Isi kartu ucapan wajib diisi" };
  }

  return { valid: true };
}

export async function createCustomerOrder(
  input: CreateCustomerOrderInput,
): Promise<{ success: boolean; orderId?: string; error?: string }> {
  try {
    // Validate input first
    const validation = validateCreateOrderInput(input);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const supabase = createClient();

    // Parse lat/long if location URL is provided
    const { latitude, longitude } = input.location_url
      ? parseLatLongFromUrl(input.location_url)
      : { latitude: null, longitude: null };

    // Calculate promo discount if promo code provided
    let promo_discount = 0;
    if (input.promo_code) {
      const { isValid, discount } = validatePromoCode(input.promo_code);
      if (isValid) {
        promo_discount = input.selling_price * discount;
      }
    }

    // Insert order
    const { data, error } = await supabase
      .from("orders")
      .insert({
        store_id: input.store_id,
        orderer_name: input.customer_name,
        orderer_phone: input.customer_phone,
        order_date: new Date().toISOString(),
        event_at: input.event_at,
        greeting_card_enabled: input.greeting_card_enabled === "on",
        greeting_card_message:
          input.greeting_card_enabled === "on"
            ? input.greeting_card_message || ""
            : "",
        promo_code: input.promo_code || null,
        promo_discount,
        payment_method_id: null, // TODO: Map payment_method_id from lookup
        selling_price: input.selling_price,
        estimated_cost: input.estimated_cost || 0,
        profit: input.profit || 0,
        special_request: input.special_request || null,
        bouquet_description: input.bouquet_description || null,
        status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      console.error("Error creating order:", error);

      // Handle specific error cases
      if (error.code === "23503") {
        // Foreign key violation
        return {
          success: false,
          error: "Data toko tidak valid. Hubungi admin.",
        };
      }

      return {
        success: false,
        error: "Gagal menyimpan pesanan. Coba lagi nanti.",
      };
    }

    if (!data?.id) {
      return {
        success: false,
        error: "Gagal membuat pesanan",
      };
    }

    // Insert order deliveries
    const { error: deliveryError } = await supabase
      .from("order_deliveries")
      .insert({
        order_id: data.id,
        recipient_name: input.customer_name,
        recipient_phone: input.customer_phone,
        delivery_address: input.delivery_address,
        delivery_latitude: latitude,
        delivery_longitude: longitude,
      });

    if (deliveryError) {
      console.error("Error creating order delivery:", deliveryError);
    }

    return { success: true, orderId: data.id };
  } catch (error: any) {
    console.error("Error creating customer order:", error);
    return {
      success: false,
      error: "Terjadi kesalahan sistem. Coba lagi nanti.",
    };
  }
}

export async function updateCustomerOrder(
  input: UpdateCustomerOrderInput,
): Promise<{ success: boolean; orderId?: string; error?: string }> {
  try {
    // Validate input first
    const validation = validateCreateOrderInput(input);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    if (!input.order_id || input.order_id.trim() === "") {
      return { success: false, error: "ID pesanan tidak valid" };
    }

    const supabase = createClient();

    // Parse lat/long if location URL is provided
    const { latitude, longitude } = input.location_url
      ? parseLatLongFromUrl(input.location_url)
      : { latitude: null, longitude: null };

    // Calculate promo discount if promo code provided
    let promo_discount = 0;
    if (input.promo_code) {
      const { isValid, discount } = validatePromoCode(input.promo_code);
      if (isValid) {
        promo_discount = input.selling_price * discount;
      }
    }

    const { data, error } = await supabase
      .from("orders")
      .update({
        store_id: input.store_id,
        orderer_name: input.customer_name,
        orderer_phone: input.customer_phone,
        event_at: input.event_at,
        greeting_card_enabled: input.greeting_card_enabled === "on",
        greeting_card_message:
          input.greeting_card_enabled === "on"
            ? input.greeting_card_message || ""
            : "",
        promo_code: input.promo_code || null,
        promo_discount,
        payment_method_id: input.payment_method_id || null,
        selling_price: input.selling_price,
        estimated_cost: input.estimated_cost || 0,
        profit: input.profit || 0,
        special_request: input.special_request || null,
        bouquet_description: input.bouquet_description || null,
      })
      .eq("id", input.order_id)
      .select("id")
      .single();

    if (error) {
      console.error("Error updating order:", error);

      if (error.code === "23503") {
        return {
          success: false,
          error: "Data toko atau metode bayar tidak valid.",
        };
      }

      return {
        success: false,
        error: "Gagal menyimpan perubahan pesanan. Coba lagi nanti.",
      };
    }

    if (!data?.id) {
      return {
        success: false,
        error: "Gagal memperbarui pesanan",
      };
    }

    // Update order deliveries
    const { error: deliveryError } = await supabase
      .from("order_deliveries")
      .upsert(
        {
          order_id: data.id,
          recipient_name: input.customer_name,
          recipient_phone: input.customer_phone,
          delivery_address: input.delivery_address,
          delivery_latitude: latitude,
          delivery_longitude: longitude,
        },
        { onConflict: "order_id" },
      );

    if (deliveryError) {
      console.error("Error updating order delivery:", deliveryError);
    }

    return { success: true, orderId: data.id };
  } catch (error: any) {
    console.error("Error updating customer order:", error);
    return {
      success: false,
      error: "Terjadi kesalahan sistem. Coba lagi nanti.",
    };
  }
}

// Get reference images for an order with error handling
export async function getReferenceImageUrlsWithError(orderId: string): Promise<{
  success: boolean;
  images: string[];
  error?: string;
}> {
  try {
    if (!orderId || orderId.trim() === "") {
      return {
        success: false,
        images: [],
        error: "ID pesanan tidak valid",
      };
    }

    const supabase = createClient();

    const { data: mediaRecords, error: mediaError } = await supabase
      .from("order_media")
      .select("file_path")
      .eq("order_id", orderId)
      .eq("type", "REFERENCE")
      .order("created_at", { ascending: true });

    if (mediaError) {
      console.error("[getReferenceImageUrls] Database error:", mediaError);
      return {
        success: false,
        images: [],
        error: "Gagal mengambil gambar referensi",
      };
    }

    if (!mediaRecords || mediaRecords.length === 0) {
      return {
        success: true,
        images: [],
        error: undefined,
      };
    }

    const images: string[] = [];
    for (const media of mediaRecords) {
      if (!media.file_path) continue;

      try {
        if (media.file_path.startsWith("http")) {
          // Already a URL
          images.push(media.file_path);
        } else {
          // Generate signed URL for storage file
          const { data: signedUrlData } = await supabase.storage
            .from("order-media")
            .createSignedUrl(media.file_path, 3600); // 1 hour expiry

          if (signedUrlData?.signedUrl) {
            images.push(signedUrlData.signedUrl);
          }
        }
      } catch (err) {
        console.error(
          `[getReferenceImageUrls] Failed to generate signed URL for ${media.file_path}:`,
          err,
        );
        // Continue with other images, don't fail completely
      }
    }

    return {
      success: true,
      images,
    };
  } catch (error: any) {
    console.error("[getReferenceImageUrls] Unexpected error:", error);
    return {
      success: false,
      images: [],
      error: "Gagal mengambil gambar referensi",
    };
  }
}
