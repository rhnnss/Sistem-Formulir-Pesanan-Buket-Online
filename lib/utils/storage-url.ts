import { createClient } from "@/lib/supabase/client";

/**
 * Get public URL for a storage path
 * Works for public buckets like store-assets and marketing-images
 */
export function getPublicUrlFromPath(
  bucket: string,
  imagePath: string | null | undefined,
): string | null {
  if (!imagePath) return null;

  // If already a full URL, return as is
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  const supabase = createClient();
  const { data } = supabase.storage.from(bucket).getPublicUrl(imagePath);
  return data.publicUrl;
}

/**
 * Get public URL for store asset (logo, banner)
 */
export function getStoreAssetUrl(
  imagePath: string | null | undefined,
): string | null {
  return getPublicUrlFromPath("store-assets", imagePath);
}

/**
 * Get public URL for marketing poster image
 */
export function getMarketingImageUrl(
  imagePath: string | null | undefined,
): string | null {
  return getPublicUrlFromPath("marketing-images", imagePath);
}
