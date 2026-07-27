export const formatDate = (
  dateString: string,
  withTime: boolean = true,
  format: "default" | "long" | "short" | "date-only" | "time-only" = "default",
) => {
  const date = new Date(dateString);

  const day = date.toLocaleDateString("id-ID", { day: "2-digit" });
  const month = date.toLocaleDateString("id-ID", { month: "short" });
  const year = date.toLocaleDateString("id-ID", { year: "numeric" });

  // Format panjang: "22, Desember 2025"
  if (format === "long") {
    const dayNumeric = date.toLocaleDateString("id-ID", { day: "numeric" });

    return `${dayNumeric} ${month} ${year}`;
  }

  // Format pendek: "17/12/2025"
  if (format === "short") {
    const dayNumeric = date.toLocaleDateString("id-ID", { day: "2-digit" });
    const monthNumeric = date.toLocaleDateString("id-ID", { month: "2-digit" });

    return `${dayNumeric}/${monthNumeric}/${year}`;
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
