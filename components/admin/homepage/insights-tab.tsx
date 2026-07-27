"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";
import dynamic from "next/dynamic";
import { FaShoppingBag } from "react-icons/fa";
import { FaCalendarDays, FaClock, FaCoins, FaWhatsapp } from "react-icons/fa6";

import { useLineChartData } from "@/lib/hooks/use-dashboard";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { formatDate } from "@/lib/utils/format-date";
import { formatPhoneForWA } from "@/lib/utils/format-phone";
import type { LoyalCustomer } from "@/types/local-customer";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

type InsightsTabProps = {
  loyalCustomers?: LoyalCustomer[];
  storeId?: string;
};

function getRankStyle(rank: number): string {
  if (rank === 1) return "bg-yellow-50 text-yellow-600 border-yellow-200"; // Emas
  if (rank === 2) return "bg-gray-100 text-gray-600 border-gray-300"; // Perak
  if (rank === 3) return "bg-orange-50 text-orange-600 border-orange-200"; // Perunggu
  return "bg-slate-50 text-slate-500 border-slate-100"; // Sisanya
}

export function InsightsTab({ loyalCustomers, storeId }: InsightsTabProps) {
  const { data: lineChartData } = useLineChartData(storeId);

  // Transform daily data to weekly data
  const weeklyData = lineChartData
    ? Array.from({ length: 4 }, (_, i) => {
        const weekStart = i * 7;
        const weekEnd = Math.min(
          (i + 1) * 7,
          lineChartData.currentMonth.data.length,
        );
        const weekData = lineChartData.currentMonth.data.slice(
          weekStart,
          weekEnd,
        );
        const weekRevenue = weekData.reduce((sum, day) => sum + day.revenue, 0);
        return weekRevenue;
      })
    : [0, 0, 0, 0];

  return (
    <div className="flex flex-col gap-4 px-3 pb-6">
      <Card className="gap-4 px-4 py-4.5">
        <CardHeader className="p-0">
          <div className="flex flex-col gap-1">
            <h3 className="text-grey-800 text-lg font-bold">
              Performa Bulan Ini
            </h3>
            <p className="text-grey-500 text-sm">Pendapatan per minggu</p>
          </div>
        </CardHeader>
        <CardBody className="p-0">
          <Chart
            options={{
              chart: {
                type: "area",
                toolbar: { show: false },
                fontFamily: "inherit",
              },
              colors: ["#22c55e"],
              dataLabels: { enabled: false },
              stroke: { curve: "smooth", width: 3 },
              fill: {
                type: "gradient",
                gradient: {
                  shadeIntensity: 1,
                  opacityFrom: 0.4,
                  opacityTo: 0.05,
                  stops: [0, 100],
                },
              },
              xaxis: {
                categories: ["Minggu 1", "Minggu 2", "Minggu 3", "Minggu 4"],
                axisBorder: { show: false },
                axisTicks: { show: false },
              },
              yaxis: {
                labels: {
                  formatter: (val) => `${(Number(val) / 1000).toFixed(0)}rb`,
                },
              },
              grid: {
                borderColor: "#f1f5f9",
                strokeDashArray: 4,
              },
              tooltip: {
                y: {
                  formatter: (val) => formatCurrency(Number(val)),
                },
              },
            }}
            series={[
              {
                name: "Pendapatan",
                data: weeklyData,
              },
            ]}
            type="area"
            height={300}
          />
        </CardBody>
      </Card>

      <div className="flex items-center justify-between rounded-xl bg-gray-100 px-4 py-3">
        <h3 className="text-grey-800 text-lg font-bold">Pelanggan Setia</h3>
      </div>

      {loyalCustomers?.map((customer) => {
        const waLink = customer.customerPhone
          ? `https://wa.me/${formatPhoneForWA(customer.customerPhone)}`
          : null;

        return (
          <Card
            key={customer.customerName}
            className="group relative flex flex-col gap-3 p-4"
          >
            <CardHeader className="flex items-start justify-between p-0">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded border text-xs font-bold ${
                    customer.rank <= 3
                      ? getRankStyle(customer.rank)
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  <span className="text-[9px] font-normal opacity-70">
                    RANK
                  </span>
                  <span>{customer.rank}</span>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {customer.customerName}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium tracking-wide uppercase">
                      <FaClock size={10} /> {customer.daysAsCustomer} hari
                    </span>
                  </div>
                </div>
              </div>

              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center rounded-full text-green-600"
                >
                  <FaWhatsapp className="text-2xl" />
                </a>
              )}
            </CardHeader>

            <CardBody className="mt-1 grid grid-cols-2 divide-x divide-slate-100 rounded border border-slate-100 bg-slate-50/50 p-0">
              <div className="flex flex-col p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  <FaCoins size={12} /> Total Belanja
                </div>

                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(customer.totalSpent)}
                </span>
              </div>

              <div className="flex flex-col p-3 pl-4">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  <FaShoppingBag size={12} /> Pesanan
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatNumber(customer.totalOrders)}
                  </span>
                  <span className="text-[10px] text-slate-400">trx</span>
                </div>
              </div>

              <div className="col-span-2 h-px bg-slate-100"></div>

              <div className="flex flex-col p-3">
                <span className="mb-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Rata-rata
                </span>
                <span className="font-mono text-sm font-medium text-slate-700 tabular-nums">
                  {formatCurrency(customer.averageOrderValue)}
                </span>
              </div>

              <div className="flex flex-col p-3 pl-4">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  <FaCalendarDays size={12} /> Terakhir
                </div>
                <span className="text-xs font-medium text-slate-700">
                  {formatDate(customer.lastOrderDate)}
                </span>
              </div>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}
