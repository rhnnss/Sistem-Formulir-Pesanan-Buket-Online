/**
 * Excel Export Utility using ExcelJS
 * Provides functions to export seller goals data to Excel format
 */

import ExcelJS from "exceljs";

import type { SellerGoalsExportData } from "@/types/seller-goals";

const FONT_HEADER = { name: "Calibri", size: 11, bold: true };
const FONT_TITLE = { name: "Calibri", size: 14, bold: true };
const FONT_NORMAL = { name: "Calibri", size: 10 };

const ALIGN_CENTER = {
  vertical: "middle" as const,
  horizontal: "center" as const,
};
const ALIGN_LEFT = { vertical: "middle" as const, horizontal: "left" as const };
const ALIGN_RIGHT = {
  vertical: "middle" as const,
  horizontal: "right" as const,
};

const BORDER_THIN = {
  style: "thin" as const,
  color: { argb: "FFD3D3D3" },
};

// Cell border format (all sides)
const BORDER_THIN_ALL = {
  top: BORDER_THIN,
  left: BORDER_THIN,
  bottom: BORDER_THIN,
  right: BORDER_THIN,
};

const COLOR_HEADER = "FFD9D9D9"; // abu-abu muda (header kolom)
const COLOR_TITLE = "FF2D2D2D"; // charcoal gelap (judul sheet)
const COLOR_ACCENT = "FF4D4D4D"; // abu-abu gelap (sub-judul / aksen)
const COLOR_SUCCESS = "FF4D4D4D"; // abu-abu gelap (status positif)
const COLOR_WARNING = "FF4D4D4D"; // abu-abu gelap (peringatan)
const COLOR_TOTAL = "FFD9D9D9"; // abu-abu muda (baris total)
const COLOR_DANGER_BG = "FFFFD9D9"; // merah muda (latar belakang red flag)
const COLOR_DANGER_TEXT = "FFCC0000"; // merah gelap (teks red flag)

/**
 * Format number to Indonesian currency format for display
 */
function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format percentage for display
 */
function formatPercentage(value: number): string {
  return `${value.toFixed(2)}%`;
}

/**
 * Build a Unicode bar chart visualization
 */
function buildUnicodeBar(value: number, max: number, width = 20): string {
  if (max === 0) return "░".repeat(width);
  const filled = Math.round((value / max) * width);
  return "█".repeat(filled) + "░".repeat(Math.max(0, width - filled));
}

/**
 * Create a styled header row
 */
function createHeaderRow(
  worksheet: ExcelJS.Worksheet,
  headers: string[],
  rowNumber: number,
  width: number[] = [],
): ExcelJS.Row {
  const row = worksheet.getRow(rowNumber);
  row.font = FONT_HEADER;
  row.alignment = ALIGN_CENTER;
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: COLOR_HEADER },
  };
  row.border = {
    top: BORDER_THIN,
    left: BORDER_THIN,
    bottom: BORDER_THIN,
    right: BORDER_THIN,
  };
  row.height = 22;

  headers.forEach((header, index) => {
    const cell = row.getCell(index + 1);
    cell.value = header;
    if (width[index]) {
      worksheet.getColumn(index + 1).width = width[index];
    }
  });

  return row;
}

/**
 * Create a styled title row
 */
function createTitleRow(
  worksheet: ExcelJS.Worksheet,
  title: string,
  rowNumber: number,
  color: string = COLOR_TITLE,
): ExcelJS.Row {
  const row = worksheet.getRow(rowNumber);
  row.font = { ...FONT_TITLE, color: { argb: "FFFFFFFF" } };
  row.alignment = ALIGN_CENTER;
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: color },
  };
  row.height = 28;

  const cell = row.getCell(1);
  cell.value = title;

  return row;
}

/**
 * Create a total row with distinct styling
 */
function createTotalRow(
  worksheet: ExcelJS.Worksheet,
  rowNumber: number,
  lastColumn: number,
): ExcelJS.Row {
  const row = worksheet.getRow(rowNumber);
  row.font = FONT_HEADER;
  row.alignment = ALIGN_RIGHT;
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: COLOR_TOTAL },
  };
  row.border = {
    top: { style: "double", color: { argb: "FF000000" } },
    bottom: BORDER_THIN,
  };

  for (let i = 1; i <= lastColumn; i++) {
    const cell = row.getCell(i);
    cell.border = {
      top: { style: "double", color: { argb: "FF000000" } },
      bottom: BORDER_THIN,
      left: i === 1 ? BORDER_THIN : undefined,
      right: i === lastColumn ? BORDER_THIN : undefined,
    };
  }

  return row;
}

/**
 * Apply cell borders
 */
function applyCellBorder(
  cell: ExcelJS.Cell,
  sides: {
    top?: boolean;
    left?: boolean;
    bottom?: boolean;
    right?: boolean;
  } = {},
): void {
  cell.border = {
    top: sides.top ? BORDER_THIN : undefined,
    left: sides.left ? BORDER_THIN : undefined,
    bottom: sides.bottom ? BORDER_THIN : undefined,
    right: sides.right ? BORDER_THIN : undefined,
  };
}

/**
 * Generate Excel workbook for seller goals export
 */
export async function generateSellerGoalsExcel(
  data: SellerGoalsExportData,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Bouquet Super App";
  workbook.created = new Date();

  // Create all worksheets
  createSummarySheet(workbook, data);
  createMonthlyPerformanceSheet(workbook, data);
  createTopCustomersSheet(workbook, data);
  createTopProductsSheet(workbook, data);
  createDailyBreakdownSheet(workbook, data);

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

/**
 * Create Summary Sheet
 */
function createSummarySheet(
  workbook: ExcelJS.Workbook,
  data: SellerGoalsExportData,
): void {
  const worksheet = workbook.addWorksheet("Ringkasan", {
    views: [{ showGridLines: false }],
  });

  // Title
  worksheet.mergeCells("A1:E1");
  const titleRow = createTitleRow(
    worksheet,
    `LAPORAN PERFORMA PENJUALAN - ${data.storeInfo.name.toUpperCase()}`,
    1,
  );
  worksheet.getCell("A1").alignment = ALIGN_CENTER;

  // Subtitle with period
  worksheet.mergeCells("A2:E2");
  const subtitleRow = worksheet.getRow(2);
  subtitleRow.font = FONT_NORMAL;
  subtitleRow.alignment = ALIGN_CENTER;
  subtitleRow.getCell(1).value = `Periode: ${data.storeInfo.exportPeriod}`;
  subtitleRow.height = 20;

  // Export info
  worksheet.mergeCells("A3:E3");
  const infoRow = worksheet.getRow(3);
  infoRow.font = { ...FONT_NORMAL, italic: true };
  infoRow.alignment = ALIGN_CENTER;
  infoRow.getCell(1).value = `Tanggal Export: ${data.storeInfo.exportDate}`;
  infoRow.height = 18;

  // Empty row
  worksheet.getRow(4).height = 10;

  // Key Metrics Section
  let currentRow = 5;

  // Revenue Card
  createMetricCard(
    worksheet,
    "A",
    currentRow,
    "TOTAL PENDAPATAN",
    formatCurrency(data.summary.totalRevenue),
    COLOR_ACCENT,
  );

  // Profit Card
  createMetricCard(
    worksheet,
    "C",
    currentRow,
    "TOTAL KEUNTUNGAN",
    formatCurrency(data.summary.totalProfit),
    COLOR_SUCCESS,
    data.summary.totalProfit < 0,
  );

  // Expense Card
  createMetricCard(
    worksheet,
    "E",
    currentRow,
    "TOTAL PENGELUARAN",
    formatCurrency(data.summary.totalExpense),
    COLOR_WARNING,
  );

  currentRow += 5;

  // Orders and Completion
  createMetricCard(
    worksheet,
    "A",
    currentRow,
    "TOTAL PESANAN",
    data.summary.totalOrders.toString(),
    COLOR_TITLE,
  );

  createMetricCard(
    worksheet,
    "C",
    currentRow,
    "RATA-RATA NILAI PESANAN",
    formatCurrency(data.summary.averageOrderValue),
    COLOR_HEADER,
  );

  createMetricCard(
    worksheet,
    "E",
    currentRow,
    "MARGIN KEUNTUNGAN",
    formatPercentage(data.summary.profitMargin),
    COLOR_SUCCESS,
    data.summary.profitMargin < 0,
  );

  // Column widths
  worksheet.columns = [
    { width: 25 },
    { width: 18 },
    { width: 15 },
    { width: 15 },
    { width: 12 },
  ];
}

/**
 * Create a metric card visual
 */
function createMetricCard(
  worksheet: ExcelJS.Worksheet,
  startCol: string,
  startRow: number,
  label: string,
  value: string,
  color: string,
  isNegative = false,
): void {
  const endCol = String.fromCharCode(startCol.charCodeAt(0) + 1);

  // Label row
  worksheet.mergeCells(`${startCol}${startRow}:${endCol}${startRow}`);
  const labelRow = worksheet.getRow(startRow);
  labelRow.height = 20;
  const labelCell = labelRow.getCell(startCol);
  labelCell.value = label;
  labelCell.font = { ...FONT_NORMAL, size: 9 };
  labelCell.alignment = ALIGN_CENTER;
  labelCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF2F2F2" },
  };
  labelCell.border = BORDER_THIN_ALL;

  // Value row
  worksheet.mergeCells(`${startCol}${startRow + 1}:${endCol}${startRow + 1}`);
  const valueRow = worksheet.getRow(startRow + 1);
  valueRow.height = 26;
  const valueCell = valueRow.getCell(startCol);
  valueCell.value = value;
  valueCell.font = {
    ...FONT_HEADER,
    size: 14,
    color: { argb: isNegative ? COLOR_DANGER_TEXT : "FF000000" },
  };
  valueCell.alignment = ALIGN_CENTER;
  if (isNegative) {
    valueCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_DANGER_BG },
    };
  }
  valueCell.border = BORDER_THIN_ALL;
}

/**
 * Create Monthly Performance Sheet
 */
function createMonthlyPerformanceSheet(
  workbook: ExcelJS.Workbook,
  data: SellerGoalsExportData,
): void {
  const worksheet = workbook.addWorksheet("Performa Bulanan");

  // Title
  worksheet.mergeCells("A1:L1");
  createTitleRow(worksheet, "PERFORMA BULANAN", 1, COLOR_ACCENT);
  worksheet.getCell("A1").alignment = ALIGN_CENTER;

  // Empty row
  worksheet.getRow(2).height = 8;

  // Header
  const headers = [
    "Bulan",
    "Tahun",
    "Pendapatan",
    "Keuntungan",
    "Pengeluaran",
    "Total Order",
    "Selesai",
    "Pending",
    "Batal",
    "Rata-rata Order",
    "Margin (%)",
    "Trend",
  ];
  createHeaderRow(
    worksheet,
    headers,
    3,
    [15, 10, 18, 18, 18, 12, 10, 10, 10, 18, 12, 12],
  );

  // Data
  let currentRow = 4;
  let totalRevenue = 0;
  let totalProfit = 0;
  let totalExpense = 0;
  let totalOrders = 0;

  data.monthlyPerformance.forEach((month) => {
    const row = worksheet.getRow(currentRow);
    row.font = FONT_NORMAL;
    row.alignment = ALIGN_LEFT;
    row.height = 18;

    row.getCell(1).value = month.monthName;
    row.getCell(2).value = month.year;
    row.getCell(2).alignment = ALIGN_CENTER;
    row.getCell(3).value = month.totalRevenue;
    row.getCell(3).alignment = ALIGN_RIGHT;
    row.getCell(3).numFmt = '"Rp"#,##0';
    row.getCell(4).value = month.totalProfit;
    row.getCell(4).alignment = ALIGN_RIGHT;
    row.getCell(4).numFmt = '"Rp"#,##0';

    // Red flag untuk profit negatif
    if (month.totalProfit < 0) {
      row.getCell(4).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: COLOR_DANGER_BG },
      };
      row.getCell(4).font = {
        ...FONT_NORMAL,
        color: { argb: COLOR_DANGER_TEXT },
      };
    }

    row.getCell(5).value = month.totalExpense;
    row.getCell(5).alignment = ALIGN_RIGHT;
    row.getCell(5).numFmt = '"Rp"#,##0';
    row.getCell(6).value = month.totalOrders;
    row.getCell(6).alignment = ALIGN_CENTER;
    row.getCell(7).value = month.completedOrders;
    row.getCell(7).alignment = ALIGN_CENTER;
    row.getCell(8).value = month.pendingOrders;
    row.getCell(8).alignment = ALIGN_CENTER;
    row.getCell(9).value = month.cancelledOrders;
    row.getCell(9).alignment = ALIGN_CENTER;
    row.getCell(10).value = month.averageOrderValue;
    row.getCell(10).alignment = ALIGN_RIGHT;
    row.getCell(10).numFmt = '"Rp"#,##0';
    row.getCell(11).value = month.profitMargin / 100;
    row.getCell(11).alignment = ALIGN_CENTER;
    row.getCell(11).numFmt = "0.00%";

    // Trend indicator (simple comparison with previous month)
    const trendCell = row.getCell(12);
    trendCell.alignment = ALIGN_CENTER;
    if (currentRow === 4) {
      trendCell.value = "-";
    } else {
      const prevMonth =
        data.monthlyPerformance[data.monthlyPerformance.indexOf(month) - 1];
      if (prevMonth) {
        // Guard against division by zero
        const growth =
          prevMonth.totalRevenue > 0
            ? ((month.totalRevenue - prevMonth.totalRevenue) /
                prevMonth.totalRevenue) *
              100
            : month.totalRevenue > 0
              ? 100
              : 0;

        if (growth > 0) {
          trendCell.value = `▲ ${growth.toFixed(1)}%`;
          trendCell.font = {
            ...FONT_NORMAL,
            color: { argb: "FF404040" }, // dark gray untuk trend positif
          };
        } else if (growth < 0) {
          trendCell.value = `▼ ${Math.abs(growth).toFixed(1)}%`;
          trendCell.font = {
            ...FONT_NORMAL,
            color: { argb: COLOR_DANGER_TEXT },
          };
        } else {
          trendCell.value = "→ 0%";
          trendCell.font = { ...FONT_NORMAL, color: { argb: "FF808080" } }; // gray untuk flat
        }
      }
    }

    // Apply borders
    for (let i = 1; i <= 12; i++) {
      applyCellBorder(row.getCell(i), {
        left: i === 1,
        right: i === 12,
        bottom: true,
      });
    }

    totalRevenue += month.totalRevenue;
    totalProfit += month.totalProfit;
    totalExpense += month.totalExpense;
    totalOrders += month.totalOrders;
    currentRow++;
  });

  // Total row
  createTotalRow(worksheet, currentRow, 12);
  const totalRow = worksheet.getRow(currentRow);
  totalRow.getCell(1).value = "TOTAL";
  totalRow.getCell(1).alignment = ALIGN_CENTER;
  totalRow.getCell(3).value = totalRevenue;
  totalRow.getCell(3).numFmt = '"Rp"#,##0';
  totalRow.getCell(4).value = totalProfit;
  totalRow.getCell(4).numFmt = '"Rp"#,##0';
  totalRow.getCell(5).value = totalExpense;
  totalRow.getCell(5).numFmt = '"Rp"#,##0';
  totalRow.getCell(6).value = totalOrders;
  totalRow.getCell(6).alignment = ALIGN_CENTER;
  totalRow.getCell(10).value = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  totalRow.getCell(10).numFmt = '"Rp"#,##0';
  totalRow.getCell(11).value =
    totalRevenue > 0 ? totalProfit / totalRevenue : 0;
  totalRow.getCell(11).numFmt = "0.00%";
}

/**
 * Create Top Customers Sheet
 */
function createTopCustomersSheet(
  workbook: ExcelJS.Workbook,
  data: SellerGoalsExportData,
): void {
  const worksheet = workbook.addWorksheet("Pelanggan Teratas");

  // Title
  worksheet.mergeCells("A1:J1");
  createTitleRow(worksheet, "PELANGGAN SETIA", 1, COLOR_SUCCESS);
  worksheet.getCell("A1").alignment = ALIGN_CENTER;

  // Empty row
  worksheet.getRow(2).height = 8;

  // Header
  const headers = [
    "Peringkat",
    "Nama Pelanggan",
    "No. Telepon",
    "Segmen",
    "Total Order",
    "Total Belanja",
    "Rata-rata Order",
    "Tanggal Pertama",
    "Tanggal Terakhir",
    "Hari Sebagai Pelanggan",
    "Frekuensi (hari)",
  ];
  createHeaderRow(
    worksheet,
    headers,
    3,
    [12, 25, 18, 10, 14, 18, 18, 16, 16, 18, 16],
  );

  // Data
  let currentRow = 4;
  let totalSpent = 0;
  let totalOrders = 0;

  data.topCustomers.forEach((customer) => {
    const row = worksheet.getRow(currentRow);
    row.font = FONT_NORMAL;
    row.alignment = ALIGN_LEFT;
    row.height = 18;

    row.getCell(1).value = customer.rank;
    row.getCell(1).alignment = ALIGN_CENTER;
    row.getCell(2).value = customer.customerName;
    row.getCell(3).value = customer.customerPhone || "-";

    // Segment column
    const segment =
      customer.totalOrders >= 5
        ? "VIP"
        : customer.totalOrders >= 2
          ? "Regular"
          : "Baru";
    const segmentCell = row.getCell(4);
    segmentCell.value = segment;
    segmentCell.alignment = ALIGN_CENTER;
    if (segment === "VIP") {
      segmentCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFFD700" },
      };
      segmentCell.font = { ...FONT_NORMAL, bold: true };
    } else if (segment === "Regular") {
      segmentCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFD9D9D9" },
      };
    } else {
      segmentCell.font = { ...FONT_NORMAL, italic: true };
    }

    row.getCell(5).value = customer.totalOrders;
    row.getCell(5).alignment = ALIGN_CENTER;
    row.getCell(6).value = customer.totalSpent;
    row.getCell(6).alignment = ALIGN_RIGHT;
    row.getCell(6).numFmt = '"Rp"#,##0';
    row.getCell(7).value = customer.averageOrderValue;
    row.getCell(7).alignment = ALIGN_RIGHT;
    row.getCell(7).numFmt = '"Rp"#,##0';
    row.getCell(8).value = new Date(customer.firstOrderDate).toLocaleDateString(
      "id-ID",
    );
    row.getCell(8).alignment = ALIGN_CENTER;
    row.getCell(9).value = new Date(customer.lastOrderDate).toLocaleDateString(
      "id-ID",
    );
    row.getCell(9).alignment = ALIGN_CENTER;
    row.getCell(10).value = customer.daysAsCustomer;
    row.getCell(10).alignment = ALIGN_CENTER;
    row.getCell(11).value = customer.orderFrequencyDays
      ? `${customer.orderFrequencyDays.toFixed(1)} hari`
      : "-";
    row.getCell(11).alignment = ALIGN_CENTER;

    // Apply borders
    for (let i = 1; i <= 11; i++) {
      applyCellBorder(row.getCell(i), {
        left: i === 1,
        right: i === 11,
        bottom: true,
      });
    }

    // Rank badge styling
    const rankCell = row.getCell(1);
    if (customer.rank === 1) {
      rankCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFFD700" },
      };
      rankCell.font = { ...FONT_NORMAL, bold: true };
    } else if (customer.rank === 2) {
      rankCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC0C0C0" },
      };
      rankCell.font = { ...FONT_NORMAL, bold: true };
    } else if (customer.rank === 3) {
      rankCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFCD7F32" },
      };
      rankCell.font = { ...FONT_NORMAL, bold: true };
    }

    totalSpent += customer.totalSpent;
    totalOrders += customer.totalOrders;
    currentRow++;
  });

  // Summary row
  createTotalRow(worksheet, currentRow, 11);
  const summaryRow = worksheet.getRow(currentRow);
  summaryRow.getCell(1).value = "TOTAL";
  summaryRow.getCell(1).alignment = ALIGN_CENTER;
  summaryRow.getCell(5).value = totalOrders;
  summaryRow.getCell(5).alignment = ALIGN_CENTER;
  summaryRow.getCell(6).value = totalSpent;
  summaryRow.getCell(6).alignment = ALIGN_RIGHT;
  summaryRow.getCell(6).numFmt = '"Rp"#,##0';
  summaryRow.getCell(7).value = totalOrders > 0 ? totalSpent / totalOrders : 0;
  summaryRow.getCell(7).alignment = ALIGN_RIGHT;
  summaryRow.getCell(7).numFmt = '"Rp"#,##0';

  // Footnote
  currentRow++;
  worksheet.mergeCells(`A${currentRow}:K${currentRow}`);
  const footnoteRow = worksheet.getRow(currentRow);
  footnoteRow.font = { ...FONT_NORMAL, size: 8, italic: true };
  footnoteRow.getCell(1).value =
    "* Frekuensi order hanya dihitung untuk pelanggan dengan 2 atau lebih pesanan";
  footnoteRow.height = 12;
}

/**
 * Create Top Products Sheet
 */
function createTopProductsSheet(
  workbook: ExcelJS.Workbook,
  data: SellerGoalsExportData,
): void {
  const worksheet = workbook.addWorksheet("Produk Terlaris");

  // Title
  worksheet.mergeCells("A1:E1");
  createTitleRow(worksheet, "PRODUK BOUQUET TERLARIS", 1, COLOR_WARNING);
  worksheet.getCell("A1").alignment = ALIGN_CENTER;

  // Empty row
  worksheet.getRow(2).height = 8;

  // Header
  const headers = [
    "No.",
    "Deskripsi Produk",
    "Jumlah Terjual",
    "Total Pendapatan",
    "% dari Total",
  ];
  createHeaderRow(worksheet, headers, 3, [8, 50, 18, 20, 15]);

  // Data
  let currentRow = 4;
  const grandTotalRevenue = data.topProducts.reduce(
    (sum, p) => sum + p.totalRevenue,
    0,
  );

  data.topProducts.forEach((product, index) => {
    const row = worksheet.getRow(currentRow);
    row.font = FONT_NORMAL;
    row.alignment = ALIGN_LEFT;
    row.height = 20;

    row.getCell(1).value = index + 1;
    row.getCell(1).alignment = ALIGN_CENTER;
    row.getCell(2).value = product.description;
    row.getCell(3).value = product.count;
    row.getCell(3).alignment = ALIGN_CENTER;
    row.getCell(4).value = product.totalRevenue;
    row.getCell(4).alignment = ALIGN_RIGHT;
    row.getCell(4).numFmt = '"Rp"#,##0';
    row.getCell(5).value = product.percentageOfTotal / 100;
    row.getCell(5).alignment = ALIGN_CENTER;
    row.getCell(5).numFmt = "0.00%";

    // Apply borders
    for (let i = 1; i <= 5; i++) {
      applyCellBorder(row.getCell(i), {
        left: i === 1,
        right: i === 5,
        bottom: true,
      });
    }

    // Color coding for top 3
    const noCell = row.getCell(1);
    if (index === 0) {
      noCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFFD700" },
      };
      noCell.font = { ...FONT_NORMAL, bold: true };
    } else if (index === 1) {
      noCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC0C0C0" },
      };
      noCell.font = { ...FONT_NORMAL, bold: true };
    } else if (index === 2) {
      noCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFCD7F32" },
      };
      noCell.font = { ...FONT_NORMAL, bold: true };
    }

    currentRow++;
  });

  // Total row
  createTotalRow(worksheet, currentRow, 5);
  const totalRow = worksheet.getRow(currentRow);
  totalRow.getCell(1).value = "TOTAL";
  totalRow.getCell(1).alignment = ALIGN_CENTER;
  totalRow.getCell(3).value = data.topProducts.reduce(
    (sum, p) => sum + p.count,
    0,
  );
  totalRow.getCell(3).alignment = ALIGN_CENTER;
  totalRow.getCell(4).value = grandTotalRevenue;
  totalRow.getCell(4).alignment = ALIGN_RIGHT;
  totalRow.getCell(4).numFmt = '"Rp"#,##0';
  totalRow.getCell(5).value = 1;
  totalRow.getCell(5).alignment = ALIGN_CENTER;
  totalRow.getCell(5).numFmt = "0.00%";
}

/**
 * Create Daily Breakdown Sheet
 */
function createDailyBreakdownSheet(
  workbook: ExcelJS.Workbook,
  data: SellerGoalsExportData,
): void {
  const worksheet = workbook.addWorksheet("Breakdown Harian");

  // Title
  worksheet.mergeCells("A1:E1");
  createTitleRow(worksheet, "BREAKDOWN HARIAN", 1, COLOR_TITLE);
  worksheet.getCell("A1").alignment = ALIGN_CENTER;

  // Context subtitle
  worksheet.mergeCells("A2:E2");
  const today = new Date();
  const contextRow = worksheet.getRow(2);
  contextRow.font = { ...FONT_NORMAL, size: 9, italic: true };
  contextRow.alignment = ALIGN_CENTER;
  contextRow.getCell(1).value =
    `Bulan berjalan — data s.d. ${today.toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`;
  contextRow.height = 16;

  // Header
  const headers = [
    "Tanggal",
    "Pendapatan",
    "Keuntungan",
    "Jumlah Order",
    "Rata-rata Order",
  ];
  createHeaderRow(worksheet, headers, 3, [15, 18, 18, 14, 18]);

  // Data
  let currentRow = 4;
  let totalRevenue = 0;
  let totalProfit = 0;
  let totalOrders = 0;

  // Filter to only show days up to today
  const filteredDays = data.dailyBreakdown.filter((day) => {
    const dayDate = new Date(day.year, day.month, day.day);
    return dayDate <= today;
  });

  filteredDays.forEach((day) => {
    const row = worksheet.getRow(currentRow);
    row.font = FONT_NORMAL;
    row.alignment = ALIGN_LEFT;
    row.height = 18;

    // Use year, month, day directly to avoid timezone issues
    const dateObj = new Date(day.year, day.month, day.day);
    row.getCell(1).value = dateObj.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    row.getCell(2).value = day.revenue;
    row.getCell(2).alignment = ALIGN_RIGHT;
    row.getCell(2).numFmt = '"Rp"#,##0';
    row.getCell(3).value = day.profit;
    row.getCell(3).alignment = ALIGN_RIGHT;
    row.getCell(3).numFmt = '"Rp"#,##0';

    // Red flag untuk profit negatif
    if (day.profit < 0) {
      row.getCell(3).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: COLOR_DANGER_BG },
      };
      row.getCell(3).font = {
        ...FONT_NORMAL,
        color: { argb: COLOR_DANGER_TEXT },
      };
    }

    row.getCell(4).value = day.orders;
    row.getCell(4).alignment = ALIGN_CENTER;
    row.getCell(5).value = day.orders > 0 ? day.revenue / day.orders : 0;
    row.getCell(5).alignment = ALIGN_RIGHT;
    row.getCell(5).numFmt = '"Rp"#,##0';

    // Apply borders
    for (let i = 1; i <= 5; i++) {
      applyCellBorder(row.getCell(i), {
        left: i === 1,
        right: i === 5,
        bottom: true,
      });
    }

    // Highlight days with orders
    if (day.orders > 0) {
      row.getCell(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF8F8F8" },
      };
    }

    totalRevenue += day.revenue;
    totalProfit += day.profit;
    totalOrders += day.orders;
    currentRow++;
  });

  // Total row
  createTotalRow(worksheet, currentRow, 5);
  const totalRow = worksheet.getRow(currentRow);
  totalRow.getCell(1).value = "TOTAL";
  totalRow.getCell(1).alignment = ALIGN_CENTER;
  totalRow.getCell(2).value = totalRevenue;
  totalRow.getCell(2).numFmt = '"Rp"#,##0';
  totalRow.getCell(3).value = totalProfit;
  totalRow.getCell(3).numFmt = '"Rp"#,##0';
  totalRow.getCell(4).value = totalOrders;
  totalRow.getCell(4).alignment = ALIGN_CENTER;
  totalRow.getCell(5).value = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  totalRow.getCell(5).numFmt = '"Rp"#,##0';
  currentRow++;

  // Projection row for current month
  const daysInMonth = data.dailyBreakdown.length;
  const daysElapsed = filteredDays.length;
  const avgRevenuePerDay = daysElapsed > 0 ? totalRevenue / daysElapsed : 0;
  const projectedRevenue = avgRevenuePerDay * daysInMonth;
  const projectedProfit =
    totalRevenue > 0 ? (totalProfit / totalRevenue) * projectedRevenue : 0;

  const projRow = worksheet.getRow(currentRow);
  projRow.font = { ...FONT_NORMAL, italic: true };
  projRow.alignment = ALIGN_LEFT;
  projRow.height = 18;
  projRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: COLOR_HEADER },
  };

  projRow.getCell(1).value = "Proyeksi Akhir Bulan";
  projRow.getCell(1).font = { ...FONT_NORMAL, italic: true, bold: true };
  projRow.getCell(2).value = projectedRevenue;
  projRow.getCell(2).alignment = ALIGN_RIGHT;
  projRow.getCell(2).numFmt = '"Rp"#,##0';
  projRow.getCell(3).value = projectedProfit;
  projRow.getCell(3).alignment = ALIGN_RIGHT;
  projRow.getCell(3).numFmt = '"Rp"#,##0';
  projRow.getCell(4).value = "-";
  projRow.getCell(4).alignment = ALIGN_CENTER;
  projRow.getCell(5).value = "-";
  projRow.getCell(5).alignment = ALIGN_CENTER;

  for (let i = 1; i <= 5; i++) {
    applyCellBorder(projRow.getCell(i), {
      left: i === 1,
      right: i === 5,
      bottom: true,
    });
  }
}

/**
 * Generate filename for export
 */
export function generateExportFilename(storeName: string): string {
  const now = new Date();
  const date = now.toISOString().split("T")[0];
  const time = now.toTimeString().slice(0, 5).replace(":", "");
  const sanitizedName = storeName.replace(/[^a-zA-Z0-9]/g, "_");
  return `Laporan_Performa_Penjualan_${sanitizedName}_${date}_${time}.xlsx`;
}
