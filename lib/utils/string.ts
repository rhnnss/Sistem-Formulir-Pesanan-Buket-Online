/**
 * Ensures a string is valid UTF-8 and handles potential encoding issues.
 * Useful for emojis and special characters.
 */
export function ensureValidEncoding(str: string): string {
  if (!str) return "";

  // Remove Unicode Replacement Character () if it already exists
  // This often appears when copy-pasting corrupted text
  str = str.replace(/\uFFFD/g, "");

  try {
    return decodeURIComponent(encodeURIComponent(str));
  } catch (e) {
    // Remove lone surrogates to fix invalid unicode
    return str.replace(
      /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
      "",
    );
  }
}
