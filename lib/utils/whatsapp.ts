export function createWhatsAppUrl(phone: string, message: string): string {
  if (!phone) return "";

  // Ensure phone is just digits (and maybe +)
  // But usually api.whatsapp.com expects digits.
  // We assume the phone passed here is already formatted (e.g. 628...)
  // But let's be safe and strip non-digits except +
  const cleanPhone = phone.replace(/[^\d+]/g, "");

  // Robustly encode the message
  // 1. Remove replacement characters
  let cleanMessage = message.replace(/\uFFFD/g, "");

  // 2. Ensure valid UTF-8 sequences (remove lone surrogates)
  cleanMessage = cleanMessage.replace(
    /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
    "",
  );

  // 3. Encode
  const encodedMessage = encodeURIComponent(cleanMessage);

  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMessage}`;
}
