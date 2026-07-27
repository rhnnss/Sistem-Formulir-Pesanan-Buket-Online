import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { OrderStatus } from "@/lib/constants/order-status";
import { createClient } from "@/lib/supabase/client";
import { getStoreDisplayName } from "@/lib/utils/store-display";
import { getOrderMediaUrl } from "@/lib/utils/media-url";
import type { OrderMedia, Store } from "@/types";
import type { OrderWithRelations } from "@/types/order";

export function useDashboardStore(slug: string) {
  return useQuery({
    queryKey: ["dashboard", "store", slug],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("stores")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error) throw error;
      if (data) {
        data.name = getStoreDisplayName(data.slug, data.name);
      }
      return data as Store | null;
    },

    enabled: !!slug,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useThisMonthStats(storeId: string | undefined) {
  return useQuery({
    queryKey: ["dashboard", "thisMonthStats", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59,
      );

      const { data: orders, error } = await supabase
        .from("orders")
        .select("*")
        .eq("store_id", storeId)
        .gte("created_at", startOfMonth.toISOString())
        .lte("created_at", endOfMonth.toISOString());

      if (error) throw error;

      const orderList = (orders || []).filter((o) => o.status === "completed");
      const fullOrderList = orders || []; // Keep full list for counts below

      return {
        totalRevenue: orderList.reduce(
          (sum, o) => sum + (o.selling_price || 0),
          0,
        ),
        totalProfit: orderList.reduce((sum, o) => sum + (o.profit || 0), 0),
        totalExpense: orderList.reduce(
          (sum, o) => sum + (o.estimated_cost || 0),
          0,
        ),
        totalOrders: orderList.length,
        completedOrders: fullOrderList.filter((o) => o.status === "completed")
          .length,
        pendingOrders: fullOrderList.filter(
          (o) =>
            o.status === "pending" ||
            o.status === "confirmed" ||
            o.status === "in_progress",
        ).length,
        cancelledOrders: fullOrderList.filter((o) => o.status === "cancelled")
          .length,
      };
    },
    enabled: !!storeId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useMonthlyTransactions(storeId: string | undefined) {
  return useQuery({
    queryKey: ["dashboard", "monthlyTransactions", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const now = new Date();
      const months = [];
      const monthNames = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ];

      for (let i = 0; i < 12; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const startOfMonth = new Date(year, month - 1, 1);
        const endOfMonth = new Date(year, month, 0, 23, 59, 59);

        const { data: orders } = await supabase
          .from("orders")
          .select("*")
          .eq("store_id", storeId)
          .gte("created_at", startOfMonth.toISOString())
          .lte("created_at", endOfMonth.toISOString());

        const orderList = (orders || []).filter(
          (o) => o.status === "completed",
        );
        months.push({
          year,
          month,
          monthName: monthNames[month - 1],
          totalRevenue: orderList.reduce(
            (sum, o) => sum + (o.selling_price || 0),
            0,
          ),
          totalProfit: orderList.reduce((sum, o) => sum + (o.profit || 0), 0),
          totalExpense: orderList.reduce(
            (sum, o) => sum + (o.estimated_cost || 0),
            0,
          ),
          totalOrders: orderList.length,
        });
      }

      return months.reverse();
    },
    enabled: !!storeId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useLineChartData(storeId: string | undefined) {
  return useQuery({
    queryKey: ["dashboard", "lineChartData", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
      const lastMonth = lastMonthDate.getMonth();
      const lastMonthYear = lastMonthDate.getFullYear();

      const monthNames = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ];

      const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
      const endOfCurrentMonth = new Date(
        currentYear,
        currentMonth + 1,
        0,
        23,
        59,
        59,
      );

      const { data: currentMonthOrders } = await supabase
        .from("orders")
        .select("*")
        .eq("store_id", storeId)
        .gte("created_at", startOfCurrentMonth.toISOString())
        .lte("created_at", endOfCurrentMonth.toISOString());

      const startOfLastMonth = new Date(lastMonthYear, lastMonth, 1);
      const endOfLastMonth = new Date(
        lastMonthYear,
        lastMonth + 1,
        0,
        23,
        59,
        59,
      );

      const { data: lastMonthOrders } = await supabase
        .from("orders")
        .select("*")
        .eq("store_id", storeId)
        .gte("created_at", startOfLastMonth.toISOString())
        .lte("created_at", endOfLastMonth.toISOString());

      const currentMonthDailyMap = new Map();
      const daysInCurrentMonth = new Date(
        currentYear,
        currentMonth + 1,
        0,
      ).getDate();

      for (let day = 1; day <= daysInCurrentMonth; day++) {
        const date = new Date(currentYear, currentMonth, day);
        const dateStr = date.toISOString().split("T")[0];
        currentMonthDailyMap.set(dateStr, {
          date: dateStr,
          revenue: 0,
          profit: 0,
          orders: 0,
        });
      }

      (currentMonthOrders || [])
        .filter((o) => o.status !== "cancelled")
        .forEach((order) => {
          const dateStr = new Date(order.created_at)
            .toISOString()
            .split("T")[0];
          const existing = currentMonthDailyMap.get(dateStr);
          if (existing) {
            existing.revenue += order.selling_price || 0;
            existing.profit += order.profit || 0;
            existing.orders += 1;
          }
        });

      const lastMonthDailyMap = new Map();
      const daysInLastMonth = new Date(
        lastMonthYear,
        lastMonth + 1,
        0,
      ).getDate();

      for (let day = 1; day <= daysInLastMonth; day++) {
        const date = new Date(lastMonthYear, lastMonth, day);
        const dateStr = date.toISOString().split("T")[0];
        lastMonthDailyMap.set(dateStr, {
          date: dateStr,
          revenue: 0,
          profit: 0,
          orders: 0,
        });
      }

      (lastMonthOrders || [])
        .filter((o) => o.status !== "cancelled")
        .forEach((order) => {
          const dateStr = new Date(order.created_at)
            .toISOString()
            .split("T")[0];
          const existing = lastMonthDailyMap.get(dateStr);
          if (existing) {
            existing.revenue += order.selling_price || 0;
            existing.profit += order.profit || 0;
            existing.orders += 1;
          }
        });

      return {
        currentMonth: {
          month: monthNames[currentMonth],
          year: currentYear,
          data: Array.from(currentMonthDailyMap.values()),
        },
        lastMonth: {
          month: monthNames[lastMonth],
          year: lastMonthYear,
          data: Array.from(lastMonthDailyMap.values()),
        },
      };
    },
    enabled: !!storeId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useLoyalCustomers(storeId: string | undefined) {
  return useQuery({
    queryKey: ["dashboard", "loyalCustomers", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();
      const { data: orders, error } = await supabase
        .from("orders")
        .select("*, order_deliveries(*)")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const customerMap = new Map();

      (orders || [])
        .filter((o) => o.status !== "cancelled")
        .forEach((order) => {
          const name = order.order_deliveries?.recipient_name || "Unknown";
          const key = `${name}-${order.order_deliveries?.recipient_phone || ""}`;
          const existing = customerMap.get(key);

          if (existing) {
            existing.totalOrders += 1;
            existing.totalSpent += order.selling_price || 0;
            // Track earliest order date
            if (order.created_at < existing.firstOrderDate) {
              existing.firstOrderDate = order.created_at;
            }
            // Track latest order date
            if (order.created_at > existing.lastOrderDate) {
              existing.lastOrderDate = order.created_at;
            }
          } else {
            customerMap.set(key, {
              customerName: name,
              customerPhone: order.order_deliveries?.recipient_phone || null,
              totalOrders: 1,
              totalSpent: order.selling_price || 0,
              firstOrderDate: order.created_at,
              lastOrderDate: order.created_at,
            });
          }
        });

      const sortedCustomers = Array.from(customerMap.values())
        .sort((a, b) => {
          if (b.totalOrders !== a.totalOrders) {
            return b.totalOrders - a.totalOrders;
          }
          return b.totalSpent - a.totalSpent;
        })
        .slice(0, 10);

      const now = new Date();

      // Add computed fields to each customer
      return sortedCustomers.map((customer, index) => {
        const firstOrderDate = new Date(customer.firstOrderDate);
        const lastOrderDate = new Date(customer.lastOrderDate);
        const daysAsCustomer = Math.floor(
          (now.getTime() - firstOrderDate.getTime()) / (1000 * 60 * 60 * 24),
        );

        // Calculate order frequency (days between orders on average)
        let orderFrequencyDays = null;
        if (customer.totalOrders > 1) {
          const daysBetweenFirstAndLast = Math.floor(
            (lastOrderDate.getTime() - firstOrderDate.getTime()) /
              (1000 * 60 * 60 * 24),
          );
          orderFrequencyDays =
            daysBetweenFirstAndLast / (customer.totalOrders - 1);
        }

        return {
          customerName: customer.customerName,
          customerPhone: customer.customerPhone,
          totalOrders: customer.totalOrders,
          totalSpent: customer.totalSpent,
          averageOrderValue: customer.totalSpent / customer.totalOrders,
          firstOrderDate: customer.firstOrderDate,
          lastOrderDate: customer.lastOrderDate,
          daysAsCustomer,
          orderFrequencyDays,
          rank: index + 1,
        };
      });
    },
    enabled: !!storeId,
    staleTime: 0,
  });
}

export function useRecentOrders(storeId: string | undefined) {
  return useQuery({
    queryKey: ["dashboard", "recentOrders", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();

      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          order_deliveries (*),
          order_media (
            id,
            type,
            file_path,
            source,
            created_at
          )
        `,
        )
        .eq("store_id", storeId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      const orders = (data || []) as OrderWithRelations[];

      // Use stable proxy URLs instead of expiring signed URLs
      const ordersWithSignedUrls = orders.map((order) => ({
        ...order,
        order_media: (order.order_media || []).map((media) => ({
          ...media,
          signed_url: getOrderMediaUrl(media.file_path),
        })),
      }));

      const monthNames = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ];

      // Group orders by month-year
      const groupedMap = new Map<
        string,
        {
          monthYear: string;
          monthName: string;
          year: number;
          month: number;
          totalRevenue: number;
          orders: OrderWithRelations[];
        }
      >();

      (ordersWithSignedUrls || []).forEach((order) => {
        const date = new Date(order.created_at);
        const year = date.getFullYear();
        const month = date.getMonth();
        const key = `${year}-${month}`;

        if (!groupedMap.has(key)) {
          groupedMap.set(key, {
            monthYear: `${monthNames[month]} ${year}`,
            monthName: monthNames[month],
            year,
            month,
            totalRevenue: 0,
            orders: [],
          });
        }

        const group = groupedMap.get(key)!;
        if (order.status === "completed") {
          group.totalRevenue += order.selling_price || 0;
        }
        group.orders.push(order);
      });

      // Convert to array and sort by date descending
      return Array.from(groupedMap.values()).sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });
    },
    enabled: !!storeId,
    staleTime: 30 * 1000, // 30 detik
    refetchOnWindowFocus: true,
  });
}

export function useTopBouquets(storeId: string | undefined) {
  return useQuery({
    queryKey: ["dashboard", "topBouquets", storeId || ""],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();

      const { data: orders, error } = await supabase
        .from("orders")
        .select("bouquet_description, selling_price")
        .eq("store_id", storeId)
        .not("bouquet_description", "is", null)
        .not("bouquet_description", "eq", "");

      if (error) throw error;

      const bouquetMap = new Map<
        string,
        { count: number; totalRevenue: number }
      >();

      (orders || [])
        .filter((o: any) => o.status !== "cancelled")
        .forEach((order: any) => {
          const desc = order.bouquet_description || "Unknown";
          const existing = bouquetMap.get(desc);

          if (existing) {
            existing.count += 1;
            existing.totalRevenue += order.selling_price || 0;
          } else {
            bouquetMap.set(desc, {
              count: 1,
              totalRevenue: order.selling_price || 0,
            });
          }
        });

      return Array.from(bouquetMap.entries())
        .map(([description, data]) => ({
          description,
          count: data.count,
          totalRevenue: data.totalRevenue,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);
    },
    enabled: !!storeId,
    staleTime: 0,
  });
}

export function useOrders(
  storeId: string | undefined,
  status?: OrderStatus | "all",
) {
  return useQuery({
    queryKey: ["orders", storeId || "", status || "all"],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");

      const supabase = createClient();

      let query = supabase
        .from("orders")
        .select(
          `
          *,
          order_deliveries (*),
          order_media (
            id,
            type,
            file_path,
            source,
            created_at
          )
        `,
        )
        .eq("store_id", storeId)
        .order("created_at", { ascending: false });

      // Apply status filter if not "all"
      if (status && status !== "all") {
        query = query.eq("status", status);
      }

      const { data, error } = await query;

      if (error) throw error;
      const orders = (data || []) as OrderWithRelations[];

      // Use stable proxy URLs instead of expiring signed URLs
      const ordersWithSignedUrls = orders.map((order) => ({
        ...order,
        order_media: (order.order_media || []).map((media) => ({
          ...media,
          signed_url: getOrderMediaUrl(media.file_path),
        })),
      }));

      return ordersWithSignedUrls;
    },
    enabled: !!storeId,
    staleTime: 30 * 1000, // 30 detik — cukup untuk navigasi bolak-balik
    refetchOnWindowFocus: true,
  });
}

export function useOrdersSearch(
  storeId: string | undefined,
  searchQuery: string,
) {
  return useQuery({
    queryKey: ["orders", "search", storeId || "", searchQuery],
    queryFn: async () => {
      if (!storeId) throw new Error("Store ID is required");
      if (!searchQuery.trim()) return [];

      const supabase = createClient();

      const searchLower = searchQuery.toLowerCase();

      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          order_deliveries (*),
          order_media (
            id,
            type,
            file_path,
            source,
            created_at
          )
        `,
        )
        .eq("store_id", storeId)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      let orders = (data || []) as OrderWithRelations[];

      // Filter on client side for all fields including ID
      orders = orders.filter((order) => {
        const customerNameMatch = order.order_deliveries?.recipient_name
          ?.toLowerCase()
          .includes(searchLower);
        const bouquetDescMatch = order.bouquet_description
          ?.toLowerCase()
          .includes(searchLower);
        const phoneMatch = order.order_deliveries?.recipient_phone
          ?.toLowerCase()
          .includes(searchLower);
        const idMatch = order.id.toLowerCase().includes(searchLower);
        return customerNameMatch || bouquetDescMatch || phoneMatch || idMatch;
      });

      // Use stable proxy URLs instead of expiring signed URLs
      const ordersWithSignedUrls = orders.map((order) => ({
        ...order,
        order_media: (order.order_media || []).map((media) => ({
          ...media,
          signed_url: getOrderMediaUrl(media.file_path),
        })),
      }));

      return ordersWithSignedUrls;
    },
    enabled: !!storeId && searchQuery.trim().length > 0,
    staleTime: 1 * 60 * 1000,
  });
}

export function useDashboardData(slug: string | undefined) {
  const storeQuery = useDashboardStore(slug || "");
  const storeId = storeQuery.data?.id;

  const thisMonthStatsQuery = useThisMonthStats(storeId);
  const monthlyTransactionsQuery = useMonthlyTransactions(storeId);
  const lineChartDataQuery = useLineChartData(storeId);
  const loyalCustomersQuery = useLoyalCustomers(storeId);

  return {
    storeData: storeQuery.data || null,
    thisMonthStats: thisMonthStatsQuery.data,
    monthlyTransactions: monthlyTransactionsQuery.data || [],
    lineChartData: lineChartDataQuery.data,
    loyalCustomers: loyalCustomersQuery.data || [],
    isLoading:
      storeQuery.isLoading ||
      thisMonthStatsQuery.isLoading ||
      monthlyTransactionsQuery.isLoading ||
      lineChartDataQuery.isLoading ||
      loyalCustomersQuery.isLoading,
    error:
      storeQuery.error ||
      thisMonthStatsQuery.error ||
      monthlyTransactionsQuery.error ||
      lineChartDataQuery.error ||
      loyalCustomersQuery.error,
  };
}

/**
 * Get order detail by ID for admin order detail page
 */
export function useOrderDetail(orderId: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["order", "detail", orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `*,customer:customers(*),payment_method:payment_methods(*),order_media(*),store:stores(*),order_deliveries(*)`,
        )
        .eq("id", orderId)
        .single();

      if (error) {
        throw new Error(error.message);
      }

      // Use stable proxy URLs instead of expiring signed URLs
      const mediaWithSignedUrls: Array<
        OrderMedia & { signed_url: string | null }
      > = (data?.order_media || []).map((media: OrderMedia) => ({
        ...media,
        signed_url: getOrderMediaUrl(media.file_path),
      }));

      return {
        ...data,
        order_media: mediaWithSignedUrls,
      };
    },
    enabled: !!orderId,
    staleTime: 30 * 1000, // 30 detik
  });
}

/**
 * Update order status mutation
 */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      status,
      shippingCost,
    }: {
      orderId: string;
      status: string;
      shippingCost?: number;
    }) => {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId)
        .select()
        .single();

      if (error) throw new Error(error.message);

      if (shippingCost !== undefined) {
        const { error: deliveryError } = await supabase
          .from("order_deliveries")
          .update({ shipping_cost: shippingCost })
          .eq("order_id", orderId);

        if (deliveryError) throw new Error(deliveryError.message);
      }

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({
        queryKey: ["order", "detail", variables.orderId],
      });
    },
  });
}
