/**
 * Extract Google Drive ID from various URL formats
 */
export function extractDriveId(url: string): string | null {
  // Format: https://drive.google.com/file/d/FILE_ID/view
  const pattern1 = /\/file\/d\/([a-zA-Z0-9_-]+)/;
  // Format: https://drive.google.com/open?id=FILE_ID
  const pattern2 = /[?&]id=([a-zA-Z0-9_-]+)/;
  // Format: https://docs.google.com/document/d/FILE_ID
  const pattern3 = /\/document\/d\/([a-zA-Z0-9_-]+)/;
  // Format: https://docs.google.com/spreadsheets/d/FILE_ID
  const pattern4 = /\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/;

  const match1 = url.match(pattern1);
  if (match1) return match1[1];

  const match2 = url.match(pattern2);
  if (match2) return match2[1];

  const match3 = url.match(pattern3);
  if (match3) return match3[1];

  const match4 = url.match(pattern4);
  if (match4) return match4[1];

  return null;
}

/**
 * Generate embed URL for Google Drive preview
 */
export function getDriveEmbedUrl(driveId: string): string {
  return `https://drive.google.com/file/d/${driveId}/preview`;
}

/**
 * Generate direct download URL (export=download)
 */
export function getDriveDownloadUrl(driveId: string): string {
  return `https://drive.google.com/uc?export=download&id=${driveId}`;
}

/**
 * Generate view URL (opens in Google Drive viewer)
 */
export function getDriveViewUrl(driveId: string): string {
  return `https://drive.google.com/file/d/${driveId}/view`;
}

/**
 * Validate if URL is a valid Google Drive URL
 */
export function isValidDriveUrl(url: string): boolean {
  return extractDriveId(url) !== null;
}

/**
 * Convert share URL to embed URL
 */
export function convertToEmbedUrl(url: string): string | null {
  const driveId = extractDriveId(url);
  if (!driveId) return null;
  return getDriveEmbedUrl(driveId);
}
