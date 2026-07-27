/**
 * Generate rating link untuk customer
 * Link ini bisa di-share via WhatsApp, email, atau channel lain
 */
export function generateRatingLink({
  orderId,
  customerName,
  customerPhone,
  storeName,
  baseUrl = globalThis.window === undefined
    ? ""
    : globalThis.window.location.origin,
}: {
  orderId: string;
  customerName: string;
  customerPhone: string;
  storeName: string;
  baseUrl?: string;
}): string {
  const params = new URLSearchParams({
    orderId,
    customerName: encodeURIComponent(customerName),
    customerPhone: encodeURIComponent(customerPhone),
    storeName: encodeURIComponent(storeName),
  });

  return `${baseUrl}/rating?${params.toString()}`;
}

/**
 * Generate WhatsApp message dengan rating link
 */
export function generateRatingWhatsAppMessage({
  customerName,
  storeName,
  ratingLink,
}: {
  customerName: string;
  storeName: string;
  ratingLink: string;
}): string {
  return `Halo ${customerName}! 🌸\n\nTerima kasih telah memesan di ${storeName}. Kami sangat menghargai kepercayaan Anda.\n\nBisakah Anda memberikan rating untuk pesanan ini? Feedback Anda sangat membantu kami meningkatkan layanan.\n\n⭐ Berikan Rating di Google Maps: ${ratingLink}\n\nTerima kasih! 💐`;
}

/**
 * Generate WhatsApp URL dengan rating message
 */
export function generateRatingWhatsAppUrl({
  customerPhone,
  customerName,
  storeName,
  ratingLink,
}: {
  customerPhone: string;
  customerName: string;
  storeName: string;
  ratingLink: string;
}): string {
  const message = generateRatingWhatsAppMessage({
    customerName,
    storeName,
    ratingLink,
  });

  const encodedMessage = encodeURIComponent(message);
  const cleanPhone = customerPhone.replace(/\D/g, "");

  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}
