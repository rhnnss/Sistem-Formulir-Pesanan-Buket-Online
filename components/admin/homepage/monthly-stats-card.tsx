"use client";

import { formatCurrency } from "@/lib/utils";
import type { MonthlyStats } from "@/types/dashboard";

type MonthlyStatsCardProps = {
  thisMonthStats?: MonthlyStats | null;
};

export function MonthlyStatsCard({ thisMonthStats }: MonthlyStatsCardProps) {
  return (
    <>
      <div className="flex flex-col items-center justify-center gap-2 px-3 py-4.5">
        <span className="text-grey-600">Total Pendapatan</span>
        <h1 className="text-grey-800 text-3xl font-bold">
          {formatCurrency(thisMonthStats?.totalRevenue ?? 0)}
        </h1>
        <span className="text-grey-600">
          Dari{" "}
          <span className="text-grey-800 font-semibold">
            {thisMonthStats?.totalOrders ?? 0}
          </span>{" "}
          pesanan bulan ini
        </span>
      </div>

      <div className="mx-3 flex items-center gap-3">
        <div className="bg-linear-green w-full rounded-2xl px-3 py-4.5">
          <span className="text-white">Keuntungan</span>
          <h2 className="text-lg font-bold text-white">
            {formatCurrency(thisMonthStats?.totalProfit ?? 0)}
          </h2>
        </div>
        <div className="w-full rounded-2xl bg-gray-200 px-3 py-4.5">
          <span className="text-grey-800">Pengeluaran</span>
          <h2 className="text-grey-800 text-lg font-bold">
            {formatCurrency(thisMonthStats?.totalExpense ?? 0)}
          </h2>
        </div>
      </div>
    </>
  );
}
