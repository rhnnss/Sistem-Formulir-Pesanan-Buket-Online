/**
 * Format date to Indonesian locale
 * @param date - Date object or string
 * @param options - Intl.DateTimeFormatOptions
 * @returns Formatted date string
 */
export const formatDate = (
  dateString: string,
  withTime: boolean = true,
  format: "default" | "long" | "short" | "date-only" | "time-only" = "default",
) => {
  const date = new Date(dateString);

  const day = date.toLocaleDateString("id-ID", { day: "2-digit" });
  const month = date.toLocaleDateString("id-ID", { month: "long" });
  const year = date.toLocaleDateString("id-ID", { year: "numeric" });

  // Format panjang: "22, Desember 2025"
  if (format === "long") {
    const dayNumeric = date.toLocaleDateString("id-ID", { day: "numeric" });

    return `${dayNumeric}, ${month} ${year}`;
  }

  // Format pendek: "17/12/2025"
  if (format === "short") {
    const dayNumeric = date.toLocaleDateString("id-ID", { day: "2-digit" });
    const monthNumeric = date.toLocaleDateString("id-ID", { month: "2-digit" });

    return `${year}/${monthNumeric}/${dayNumeric}`;
  }

  // Format date-only: "2025-12-17"
  if (format === "date-only") {
    const monthNumeric = date.toLocaleDateString("id-ID", { month: "2-digit" });
    return `${year}-${monthNumeric}-${day}`;
  }

  // Format time-only: "14:30:45"
  if (format === "time-only") {
    const hour = date.getHours().toString().padStart(2, "0");
    const minute = date.getMinutes().toString().padStart(2, "0");
    const second = date.getSeconds().toString().padStart(2, "0");

    return `${hour}:${minute}:${second}`;
  }

  // Format default
  if (!withTime) {
    return `${day} ${month} ${year}`;
  }

  const hour = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return `${day} ${month} ${year}, ${hour}`;
};

/**
 * Format time to HH:mm format
 * @param time - Time string or Date
 * @returns Formatted time (e.g., "15:30")
 */
export function formatTime(time: Date | string): string {
  const dateObj = typeof time === "string" ? new Date(time) : time;
  return dateObj.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// /**
//  * Format date and time together
//  * @param date - Date object or string
//  * @returns Formatted date and time (e.g., "14 Mei 2025, 15:30")
//  */
// export function formatDateTime(date: Date | string): string {
//   const dateObj = typeof date === "string" ? new Date(date) : date;
//   return `${formatDate(dateObj)}, ${formatTime(dateObj)}`;
// }

// /**
//  * Get relative time (e.g., "2 jam yang lalu")
//  * @param date - Date object or string
//  * @returns Relative time string
//  */
// export function getRelativeTime(date: Date | string): string {
//   const dateObj = typeof date === "string" ? new Date(date) : date;
//   const now = new Date();
//   const diffMs = now.getTime() - dateObj.getTime();
//   const diffMins = Math.floor(diffMs / 60000);
//   const diffHours = Math.floor(diffMs / 3600000);
//   const diffDays = Math.floor(diffMs / 86400000);

//   if (diffMins < 1) return "Baru saja";
//   if (diffMins < 60) return `${diffMins} menit yang lalu`;
//   if (diffHours < 24) return `${diffHours} jam yang lalu`;
//   if (diffDays < 7) return `${diffDays} hari yang lalu`;

//   return formatDate(dateObj);
// }

/**
 * Format ISO date string or raw digits to DDMMYYYYHHmm format for PatternFormat
 */
export const formatISOToDigits = (value: string | null | undefined) => {
  if (!value) return "";

  // If it's already a sequence of digits (up to 12), it's our internal state during typing
  if (/^\d{1,12}$/.test(value)) return value;

  try {
    const date = new Date(value);
    if (isNaN(date.getTime())) return "";

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}${month}${year}${hours}${minutes}`;
  } catch {
    return "";
  }
};

/**
 * Parse DDMMYYYYHHmm digits back to ISO string.
 * Returns raw digits if incomplete to allow partial editing.
 */
export const parseDigitsToISO = (displayValue: string) => {
  if (!displayValue) return "";

  if (displayValue.length < 12) return displayValue;

  const day = parseInt(displayValue.substring(0, 2), 10);
  const month = parseInt(displayValue.substring(2, 4), 10);
  const year = parseInt(displayValue.substring(4, 8), 10);
  const hours = parseInt(displayValue.substring(8, 10), 10);
  const minutes = parseInt(displayValue.substring(10, 12), 10);

  try {
    const date = new Date(year, month - 1, day, hours, minutes);
    if (isNaN(date.getTime())) return displayValue;
    return date.toISOString();
  } catch {
    return displayValue;
  }
};
