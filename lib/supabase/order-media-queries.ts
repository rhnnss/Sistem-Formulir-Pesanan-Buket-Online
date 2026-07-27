import { createClient } from "@/lib/supabase/client";
import { compressToWebP } from "@/lib/utils/image-compress";

/**
 * Compress image to WebP format before upload
 */
async function compressImage(file: File): Promise<File> {
  return compressToWebP(file);
}

/**
 * Get order with reference images as signed URLs
 * Example usage for displaying order details with images
 */
export async function getOrderWithMedia(orderId: string) {
  const supabase = createClient();

  // Fetch order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (orderError || !order) {
    return null;
  }

  // Fetch order media (reference images)
  const { data: mediaRecords, error: mediaError } = await supabase
    .from("order_media")
    .select("*")
    .eq("order_id", orderId)
    .eq("type", "REFERENCE");

  if (mediaError) {
    return { ...order, referenceImages: [] };
  }

  // Generate signed URLs for images
  const referenceImages = await Promise.all(
    (mediaRecords || []).map(async (media) => {
      if (media.file_path && !media.file_path.startsWith("http")) {
        const { data: signedUrlData } = await supabase.storage
          .from("order-media")
          .createSignedUrl(media.file_path, 3600); // 1 hour expiry

        return {
          ...media,
          signedUrl: signedUrlData?.signedUrl || null,
        };
      }
      return media;
    }),
  );

  return {
    ...order,
    referenceImages,
  };
}

export async function getReferenceImageUrls(
  orderId: string,
): Promise<string[]> {
  const supabase = createClient();

  const { data: mediaRecords, error } = await supabase
    .from("order_media")
    .select("file_path")
    .eq("order_id", orderId)
    .eq("type", "REFERENCE");

  if (error || !mediaRecords) return [];

  const urls = await Promise.all(
    mediaRecords.map(async (media) => {
      if (!media.file_path) return "";
      if (media.file_path.startsWith("http")) return media.file_path;

      const { data: signedUrlData } = await supabase.storage
        .from("order-media")
        .createSignedUrl(media.file_path, 3600);

      return signedUrlData?.signedUrl || "";
    }),
  );

  return urls.filter((url): url is string => !!url);
}

/**
 * Delete order media from storage
 */
export async function deleteOrderMedia(filePath: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.storage
    .from("order-media")
    .remove([filePath]);

  if (error) throw error;
}

/**
 * Upload additional result images to an order
 * Pattern: ${storeId}/orders/${orderId}/${crypto.randomUUID()}.${ext}
 */
export async function uploadOrderResultImage(
  storeId: string,
  orderId: string,
  file: File,
): Promise<string> {
  const supabase = createClient();

  // Compress image first
  const compressedFile = await compressImage(file);
  const fileExt = compressedFile.type.split("/")[1];
  const fileName = `${storeId}/orders/${orderId}/${crypto.randomUUID()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("order-media")
    .upload(fileName, compressedFile, {
      contentType: compressedFile.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Failed to upload image: ${uploadError.message}`);
  }

  // Create order_media record
  const { error: mediaError } = await supabase.from("order_media").insert({
    order_id: orderId,
    type: "RESULT",
    file_path: fileName,
    source: "UPLOAD",
  });

  if (mediaError) {
    // Try to clean up uploaded file
    await supabase.storage.from("order-media").remove([fileName]);
    throw new Error(`Failed to create media record: ${mediaError.message}`);
  }

  return fileName;
}
