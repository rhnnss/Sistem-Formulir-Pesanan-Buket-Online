/**
 * Checks if a string is a valid Google Maps URL
 */
export function isGoogleMapsUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://goo.gl/maps/") ||
    trimmed.startsWith("https://maps.app.goo.gl/") ||
    trimmed.startsWith("https://maps.google.com/") ||
    trimmed.startsWith("https://www.google.com/maps/")
  );
}

/**
 * Extracts a Google Maps URL from a string if one exists
 */
export function extractGoogleMapsUrl(text: string): string | null {
  if (!text) return null;

  const mapsRegex =
    /(https?:\/\/(?:goo\.gl\/maps\/|maps\.app\.goo\.gl\/|maps\.google\.com\/|www\.google\.com\/maps\/)\S+)/i;
  const match = text.match(mapsRegex);

  return match ? match[0] : null;
}
