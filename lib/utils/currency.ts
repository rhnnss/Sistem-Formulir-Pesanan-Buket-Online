/**
 * Format number to Indonesian Rupiah currency format
 * @param n - Number to format
 * @returns Formatted currency string (e.g., "Rp 250.000")
 */
export function formatCurrency(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);
}

/**
 * Parse string to number by extracting digits only
 * Useful for parsing currency input or formatted numbers
 * @param s - String to parse (e.g., "250.000" or "Rp 250,000")
 * @returns Parsed number (e.g., 250000)
 */
export function parseNumber(s: string): number {
  const digits = s.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

/**
 * Format number with thousands separator
 * @param n - Number to format
 * @returns Formatted number string (e.g., "250.000")
 */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("id-ID").format(Number.isFinite(n) ? n : 0);
}

/**
 * Format phone number to Indonesian WhatsApp format
 * Converts 08xxx to +628xxx for WhatsApp links
 * @param phone - Phone number string
 * @returns Formatted phone number
 */
export function formatPhoneForWhatsApp(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("08")) {
    return `+62${cleaned.substring(1)}`;
  }
  if (cleaned.startsWith("62")) {
    return `+${cleaned}`;
  }
  return cleaned;
}
