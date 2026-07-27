/**
 * Generate unique order ID with format: PREFIX-YYYY-MM-NNN
 * @param prefix - Prefix for order ID (e.g., "BKT", "INV")
 * @param sequenceNumber - Sequence number for the month
 * @returns Formatted order ID (e.g., "BKT-2025-03-021")
 */
export function generateOrderId(
  prefix: string = "BKT",
  sequenceNumber: number,
): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const sequence = String(sequenceNumber).padStart(3, "0");

  return `${prefix}-${year}-${month}-${sequence}`;
}

/**
 * Generate UUID v4
 * @returns UUID string
 */
export function generateUUID(): string {
  return crypto.randomUUID();
}

/**
 * Create slug from string
 * @param str - String to convert to slug
 * @returns Slug string (e.g., "my-bouquet-shop")
 */
export function createSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-"); // Replace multiple hyphens with single hyphen
}
