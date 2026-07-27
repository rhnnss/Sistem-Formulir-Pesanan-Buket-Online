export const formatNumber = (
  value: string | number | null | undefined,
  mode: "currency" | "decimal" | "percent" | "unit" = "currency",
): string => {
  // Handle null, undefined, atau empty string
  if (value === null || value === undefined || value === "") {
    return "0";
  }

  let num = typeof value === "string" ? parseFloat(value) : value;

  // Handle NaN
  if (isNaN(num)) {
    return "0";
  }

  // Konfigurasi berdasarkan mode
  switch (mode) {
    case "currency":
      // Menggunakan koma sebagai pemisah ribuan
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
        currencyDisplay: "symbol",
        useGrouping: true,
      })
        .format(Math.ceil(num))
        .replace(/\./g, ","); // Mengganti titik dengan koma

    case "percent":
      return new Intl.NumberFormat("id-ID", {
        style: "percent",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(num / 100); // Intl.NumberFormat percent mengalikan dengan 100

    case "decimal":
      return new Intl.NumberFormat("id-ID", {
        style: "decimal",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(num);

    case "unit":
      return new Intl.NumberFormat("id-ID", {
        style: "decimal",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(Math.ceil(num));

    default:
      return new Intl.NumberFormat("id-ID", {
        style: "decimal",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(num);
  }
};
