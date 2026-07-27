export function formatPhoneForWA(phone: string): string {
  if (!phone) return "";

  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, "");

  // If starts with 0, replace with 62
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  }

  // If starts with 8, assuming it's missing the country code (ID)
  if (cleaned.startsWith("8")) {
    cleaned = "62" + cleaned;
  }

  return cleaned;
}

/**
 * Normalize phone number for input field display when UI shows +62 prefix
 * Converts formats like "08123456789" or "6281234567890" to "81234567890"
 */
export function normalizePhoneForInput(phone: string): string {
  if (!phone) return "";

  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, "");

  // If starts with 0, remove the 0 (e.g., "08123456789" → "81234567890")
  if (cleaned.startsWith("0")) {
    return cleaned.slice(1);
  }

  // If starts with 62, remove the 62 (e.g., "6281234567890" → "81234567890")
  if (cleaned.startsWith("62")) {
    return cleaned.slice(2);
  }

  // If starts with 8, return as is
  if (cleaned.startsWith("8")) {
    return cleaned;
  }

  return cleaned;
}

export function formatPhoneDisplay(phone: string): string {
  if (!phone) return "";
  // Formats as 0812-3456-7890 if possible, or just returns cleaned version
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("62")) {
    return "0" + cleaned.slice(2).replace(/(\d{4})(\d{4})(\d+)/, "$1-$2-$3");
  }
  return cleaned.replace(/(\d{4})(\d{4})(\d+)/, "$1-$2-$3");
}
