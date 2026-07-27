/**
 * API Route for Seller Goals Export
 * Generates Excel files with comprehensive seller performance data
 */

import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import {
  generateSellerGoalsExcel,
  generateExportFilename,
} from "@/lib/utils/excel-export";
import type {
  SellerGoalsExportData,
  MonthlyGoalPerformance,
  CustomerGoalStats,
  ProductGoalStats,
} from "@/types/seller-goals";

/**
 * Use OpenAI to intelligently deduplicate similar bouquet names
 */
async function deduplicateBouquets(
  bouquetNames: string[],
): Promise<Map<string, string>> {
  const uniqueNames = Array.from(new Set(bouquetNames));

  // If names are few, skip AI deduplication (cost optimization)
  if (uniqueNames.length <= 3) {
    const map = new Map<string, string>();
    uniqueNames.forEach((name) => map.set(name, name));
    return map;
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.warn("OPENAI_API_KEY not set, skipping AI deduplication");
      const map = new Map<string, string>();
      uniqueNames.forEach((name) => map.set(name, name));
      return map;
    }

    const response = await fetch("https://ai.sumopod.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a product categorization expert. Your job is to identify and group similar bouquet product names. Return ONLY valid JSON, no other text.",
          },
          {
            role: "user",
            content: `Group these bouquet product names into categories where similar/duplicate names are grouped together.
Return a JSON object where keys are original names and values are the canonical name for their group.
Example format: {"Buket Pastel Mix": "Buket Pastel Mix", "Buket Pastel mix": "Buket Pastel Mix", "Fresh Flowers": "Fresh Flowers"}

Product names: ${JSON.stringify(uniqueNames)}`,
          },
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      console.warn("OpenAI API error, skipping deduplication");
      const map = new Map<string, string>();
      uniqueNames.forEach((name) => map.set(name, name));
      return map;
    }

    const data = (await response.json()) as any;
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      console.warn("No content from OpenAI");
      const map = new Map<string, string>();
      uniqueNames.forEach((name) => map.set(name, name));
      return map;
    }

    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn("Could not parse JSON from OpenAI response");
      const map = new Map<string, string>();
      uniqueNames.forEach((name) => map.set(name, name));
      return map;
    }

    const grouping = JSON.parse(jsonMatch[0]) as Record<string, string>;
    const deduplicationMap = new Map(Object.entries(grouping));

    return deduplicationMap;
  } catch (error) {
    console.error("Error in AI deduplication:", error);
    // Fallback to exact match
    const map = new Map<string, string>();
    uniqueNames.forEach((name) => map.set(name, name));
    return map;
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const storeSlug = searchParams.get("storeSlug");
    const monthsParam = searchParams.get("months"); // Number of months to include (default: 12)

    if (!storeSlug) {
      return NextResponse.json(
        { error: "storeSlug is required" },
        { status: 400 },
      );
    }

    const months = monthsParam ? parseInt(monthsParam, 10) : 12;
    const supabase = await createClient();

    // Get store info
    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("*")
      .eq("slug", storeSlug)
      .single();

    if (storeError || !store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    const now = new Date();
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

    // Fetch monthly performance data
    const monthlyPerformance: MonthlyGoalPerformance[] = [];
    for (let i = 0; i < months; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0, 23, 59, 59);

      const { data: orders } = await supabase
        .from("orders")
        .select("*")
        .eq("store_id", store.id)
        .gte("created_at", startOfMonth.toISOString())
        .lte("created_at", endOfMonth.toISOString());

      const orderList = orders || [];
      // Exclude cancelled orders from revenue/profit/expense calculations
      const relevantOrders = orderList.filter(
        (o: any) => o.status !== "cancelled",
      );

      const totalRevenue = relevantOrders.reduce(
        (sum: number, o: any) => sum + (o.selling_price || 0),
        0,
      );
      const totalProfit = relevantOrders.reduce(
        (sum: number, o: any) => sum + (o.profit || 0),
        0,
      );
      const totalExpense = relevantOrders.reduce(
        (sum: number, o: any) => sum + (o.estimated_cost || 0),
        0,
      );
      // totalOrders tetap menghitung semua orders (including cancelled)
      const totalOrders = orderList.length;
      const completedOrders = orderList.filter(
        (o) => o.status === "completed",
      ).length;
      const pendingOrders = orderList.filter(
        (o) =>
          o.status === "pending" ||
          o.status === "confirmed" ||
          o.status === "in_progress",
      ).length;
      const cancelledOrders = orderList.filter(
        (o) => o.status === "cancelled",
      ).length;

      monthlyPerformance.push({
        year,
        month,
        monthName: monthNames[month - 1],
        totalRevenue,
        totalProfit,
        totalExpense,
        totalOrders,
        completedOrders,
        pendingOrders,
        cancelledOrders,
        averageOrderValue:
          relevantOrders.length > 0 ? totalRevenue / relevantOrders.length : 0,
        profitMargin: totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0,
      });
    }

    // Reverse to have chronological order
    monthlyPerformance.reverse();

    // Calculate summary stats
    const summaryTotalRevenue = monthlyPerformance.reduce(
      (sum, m) => sum + m.totalRevenue,
      0,
    );
    const summaryTotalProfit = monthlyPerformance.reduce(
      (sum, m) => sum + m.totalProfit,
      0,
    );
    const summaryTotalExpense = monthlyPerformance.reduce(
      (sum, m) => sum + m.totalExpense,
      0,
    );
    const summaryTotalOrders = monthlyPerformance.reduce(
      (sum, m) => sum + m.totalOrders,
      0,
    );

    // Fetch loyal customers
    const { data: allOrders } = await supabase
      .from("orders")
      .select("*, order_deliveries(*)")
      .eq("store_id", store.id)
      .order("created_at", { ascending: false });

    const customerMap = new Map<string, CustomerGoalStats>();

    (allOrders || []).forEach((order: any) => {
      const name = order.order_deliveries?.recipient_name || "Unknown";
      const key = `${name}-${order.order_deliveries?.recipient_phone || ""}`;
      const existing = customerMap.get(key);

      if (existing) {
        existing.totalOrders += 1;
        existing.totalSpent += order.selling_price || 0;
        if (order.created_at < existing.firstOrderDate) {
          existing.firstOrderDate = order.created_at;
        }
        if (order.created_at > existing.lastOrderDate) {
          existing.lastOrderDate = order.created_at;
        }
      } else {
        customerMap.set(key, {
          rank: 0, // Will be set later
          customerName: name,
          customerPhone: order.order_deliveries?.recipient_phone || null,
          totalOrders: 1,
          totalSpent: order.selling_price || 0,
          averageOrderValue: 0, // Will be calculated
          firstOrderDate: order.created_at,
          lastOrderDate: order.created_at,
          daysAsCustomer: 0, // Will be calculated
          orderFrequencyDays: null, // Will be calculated
        });
      }
    });

    // Process customer stats
    const topCustomers = Array.from(customerMap.values())
      .map((customer, index) => {
        const firstOrderDate = new Date(customer.firstOrderDate);
        const lastOrderDate = new Date(customer.lastOrderDate);
        const daysAsCustomer = Math.floor(
          (now.getTime() - firstOrderDate.getTime()) / (1000 * 60 * 60 * 24),
        );

        let orderFrequencyDays: number | null = null;
        if (customer.totalOrders > 1) {
          const daysBetweenFirstAndLast = Math.floor(
            (lastOrderDate.getTime() - firstOrderDate.getTime()) /
              (1000 * 60 * 60 * 24),
          );
          orderFrequencyDays =
            daysBetweenFirstAndLast / (customer.totalOrders - 1);
        }

        return {
          ...customer,
          averageOrderValue:
            customer.totalOrders > 0
              ? customer.totalSpent / customer.totalOrders
              : 0,
          daysAsCustomer,
          orderFrequencyDays,
        };
      })
      .sort((a, b) => {
        if (b.totalOrders !== a.totalOrders) {
          return b.totalOrders - a.totalOrders;
        }
        return b.totalSpent - a.totalSpent;
      })
      .slice(0, 20)
      .map((customer, index) => ({
        ...customer,
        rank: index + 1,
      }));

    // Fetch top products
    const { data: productOrders } = await supabase
      .from("orders")
      .select("bouquet_description, selling_price")
      .eq("store_id", store.id)
      .not("bouquet_description", "is", null)
      .not("bouquet_description", "eq", "");

    // Get all unique bouquet names for AI deduplication
    const uniqueBouquets = Array.from(
      new Set(
        (productOrders || [])
          .map((o: any) => o.bouquet_description)
          .filter(Boolean),
      ),
    );

    // Use AI to deduplicate similar bouquet names
    const deduplicationMap = await deduplicateBouquets(uniqueBouquets);

    const bouquetMap = new Map<
      string,
      { count: number; totalRevenue: number }
    >();

    (productOrders || []).forEach((order: any) => {
      const originalDesc = order.bouquet_description || "Unknown";
      // Get the canonical name for this bouquet (handles duplicates)
      const canonicalDesc = deduplicationMap.get(originalDesc) || originalDesc;
      const existing = bouquetMap.get(canonicalDesc);

      if (existing) {
        existing.count += 1;
        existing.totalRevenue += order.selling_price || 0;
      } else {
        bouquetMap.set(canonicalDesc, {
          count: 1,
          totalRevenue: order.selling_price || 0,
        });
      }
    });

    const totalProductRevenue = Array.from(bouquetMap.values()).reduce(
      (sum, p) => sum + p.totalRevenue,
      0,
    );

    const topProducts: ProductGoalStats[] = Array.from(bouquetMap.entries())
      .map(([description, data]) => ({
        description,
        count: data.count,
        totalRevenue: data.totalRevenue,
        averagePrice: data.count > 0 ? data.totalRevenue / data.count : 0,
        percentageOfTotal:
          totalProductRevenue > 0
            ? (data.totalRevenue / totalProductRevenue) * 100
            : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 50);

    // Fetch daily breakdown for the most recent month
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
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
      .eq("store_id", store.id)
      .gte("created_at", startOfCurrentMonth.toISOString())
      .lte("created_at", endOfCurrentMonth.toISOString());

    const dailyMap = new Map<
      string,
      {
        revenue: number;
        profit: number;
        orders: number;
        year: number;
        month: number;
        day: number;
      }
    >();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      // Store date parts as numbers to avoid timezone issues
      dailyMap.set(
        `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        {
          revenue: 0,
          profit: 0,
          orders: 0,
          year: currentYear,
          month: currentMonth,
          day: day,
        },
      );
    }

    (currentMonthOrders || []).forEach((order: any) => {
      // Parse date in local timezone to avoid UTC conversion issues
      const orderDate = new Date(order.created_at);
      const year = orderDate.getFullYear();
      const month = orderDate.getMonth();
      const day = orderDate.getDate();
      const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const existing = dailyMap.get(dateKey);
      if (existing) {
        existing.revenue += order.selling_price || 0;
        existing.profit += order.profit || 0;
        existing.orders += 1;
      }
    });

    const dailyBreakdown = Array.from(dailyMap.entries()).map(
      ([date, data]) => ({
        date, // Format: YYYY-MM-DD
        year: data.year,
        month: data.month,
        day: data.day,
        revenue: data.revenue,
        profit: data.profit,
        orders: data.orders,
      }),
    );

    // Calculate period info with proper date handling
    const endDate = now;
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth() - months + 1,
      1,
    );
    const startMonthName = monthNames[startDate.getMonth()];
    const startYear = startDate.getFullYear();
    const endMonthName = monthNames[endDate.getMonth()];
    const endYear = endDate.getFullYear();

    // Prepare export data
    const exportData: SellerGoalsExportData = {
      storeInfo: {
        id: store.id,
        name: store.name,
        slug: store.slug,
        exportDate: now.toLocaleDateString("id-ID", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        exportPeriod: `${months} Bulan Terakhir (${startMonthName} ${startYear} - ${endMonthName} ${endYear})`,
      },
      summary: {
        storeId: store.id,
        storeName: store.name,
        period: `${months} bulan terakhir`,
        totalRevenue: summaryTotalRevenue,
        totalProfit: summaryTotalProfit,
        totalExpense: summaryTotalExpense,
        totalOrders: summaryTotalOrders,
        averageOrderValue:
          summaryTotalOrders > 0 ? summaryTotalRevenue / summaryTotalOrders : 0,
        profitMargin:
          summaryTotalRevenue > 0
            ? (summaryTotalProfit / summaryTotalRevenue) * 100
            : 0,
        completionRate: 0, // Can be calculated based on targets
      },
      monthlyPerformance,
      topCustomers,
      topProducts,
      dailyBreakdown,
    };

    // Generate Excel file
    const buffer = await generateSellerGoalsExcel(exportData);
    const filename = generateExportFilename(store.name);

    // Return the file
    return new NextResponse(buffer as any, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error generating seller goals export:", error);
    return NextResponse.json(
      {
        error: "Failed to generate export file",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
