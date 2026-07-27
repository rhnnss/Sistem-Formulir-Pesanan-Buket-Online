import type { OrderWithRelations } from "./order";

export interface OrderGroup {
  monthYear: string;
  monthName: string;
  year: number;
  month: number;
  totalRevenue: number;
  orders: OrderWithRelations[];
}

export interface MonthlyStats {
  totalRevenue: number;
  totalProfit: number;
  totalExpense: number;
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
}

export type ChipColorVariant =
  | "success"
  | "danger"
  | "primary"
  | "yellow"
  | "grey";
