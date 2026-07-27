/**
 * Types for Seller Goals Export functionality
 */

/**
 * Monthly performance data for seller goals tracking
 */
export interface MonthlyGoalPerformance {
  year: number;
  month: number;
  monthName: string;
  totalRevenue: number;
  totalProfit: number;
  totalExpense: number;
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
  profitMargin: number;
}

/**
 * Customer statistics for goals tracking
 */
export interface CustomerGoalStats {
  rank: number;
  customerName: string;
  customerPhone: string | null;
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  firstOrderDate: string;
  lastOrderDate: string;
  daysAsCustomer: number;
  orderFrequencyDays: number | null;
}

/**
 * Product/bouquet performance for goals tracking
 */
export interface ProductGoalStats {
  description: string;
  count: number;
  totalRevenue: number;
  averagePrice: number;
  percentageOfTotal: number;
}

/**
 * Store performance summary for goals tracking
 */
export interface StoreGoalSummary {
  storeId: string;
  storeName: string;
  period: string;
  totalRevenue: number;
  totalProfit: number;
  totalExpense: number;
  totalOrders: number;
  averageOrderValue: number;
  profitMargin: number;
  completionRate: number;
}

/**
 * Complete seller goals export data
 */
export interface SellerGoalsExportData {
  storeInfo: {
    id: string;
    name: string;
    slug: string;
    exportDate: string;
    exportPeriod: string;
  };
  summary: StoreGoalSummary;
  monthlyPerformance: MonthlyGoalPerformance[];
  topCustomers: CustomerGoalStats[];
  topProducts: ProductGoalStats[];
  dailyBreakdown: Array<{
    date: string;
    year: number;
    month: number;
    day: number;
    revenue: number;
    profit: number;
    orders: number;
  }>;
}

/**
 * Export options for seller goals
 */
export interface SellerGoalsExportOptions {
  storeId: string;
  startDate?: string;
  endDate?: string;
  includeMonthlyPerformance?: boolean;
  includeTopCustomers?: boolean;
  includeTopProducts?: boolean;
  includeDailyBreakdown?: boolean;
  topCustomersLimit?: number;
  topProductsLimit?: number;
}
