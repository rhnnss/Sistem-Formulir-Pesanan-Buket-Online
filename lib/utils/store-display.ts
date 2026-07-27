/**
 * Utility to handle store display names.
 * Currently used to override specific shop names based on their slug.
 */
export function getStoreDisplayName(
  slug: string | undefined | null,
  originalName: string,
): string {
  if (!slug) return originalName;

  // Specific override for bouquet-rey
  if (slug === "bouquet-rey") {
    return "Cabouquet12";
  }

  return originalName;
}
