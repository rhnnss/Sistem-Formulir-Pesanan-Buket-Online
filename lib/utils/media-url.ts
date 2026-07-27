/**
 * Generate a stable proxy URL for private storage files (order-media, etc.)
 *
 * Why proxy instead of signed URL?
 * - Signed URLs expire every hour → browser/CDN can't cache them
 * - Proxy URL is stable → browser caches for 1h, CDN for 7 days
 * - Next.js Image Optimization can also cache and serve WebP/AVIF
 *
 * Usage:
 *   getMediaProxyUrl("order-media", "storeId/orders/orderId/file.webp")
 *   → "/api/media?bucket=order-media&path=storeId%2Forders%2F..."
 */
export function getMediaProxyUrl(
  bucket: string,
  filePath: string | null | undefined,
): string | null {
  if (!filePath) return null;

  // If it's already a full URL (e.g. old signed URL stored in DB), return as-is
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }

  const params = new URLSearchParams({ bucket, path: filePath });
  return `/api/media?${params.toString()}`;
}

/**
 * Shorthand for order-media bucket
 */
export function getOrderMediaUrl(
  filePath: string | null | undefined,
): string | null {
  return getMediaProxyUrl("order-media", filePath);
}
