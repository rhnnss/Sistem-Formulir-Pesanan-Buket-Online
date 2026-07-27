export interface LoyalCustomer {
  customerName: string;
  customerPhone: string | null;
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  firstOrderDate: string;
  lastOrderDate: string;
  daysAsCustomer: number;
  orderFrequencyDays: number | null;
  rank: number;
}
