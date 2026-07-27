"use client";

import { CircularProgress } from "@heroui/progress";
import { Tab, Tabs } from "@heroui/tabs";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IoSettingsOutline } from "react-icons/io5";
import { RiHistoryLine } from "react-icons/ri";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { InsightsTab } from "@/components/admin/homepage/insights-tab";
import { MonthlyStatsCard } from "@/components/admin/homepage/monthly-stats-card";
import { OrderListsTab } from "@/components/admin/homepage/order-lists-tab";
import { useAuth } from "@/lib/hooks/use-auth";
import {
  useDashboardStore,
  useLoyalCustomers,
  useRecentOrders,
  useThisMonthStats,
} from "@/lib/hooks/use-dashboard";

export default function AdminDashboardPage() {
  const params = useParams<{ toko: string }>();
  const router = useRouter();
  const { data: user, isLoading: isLoadingUser } = useAuth();
  useEffect(() => {
    if (!isLoadingUser && !user) {
      router.push("/admin");
    }
  }, [user, isLoadingUser, router]);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { data: store, isLoading, error } = useDashboardStore(params.toko);
  const { data: thisMonthStats } = useThisMonthStats(store?.id);
  const { data: orders } = useRecentOrders(store?.id);
  const { data: loyalCustomers } = useLoyalCustomers(store?.id);

  if (!isMounted) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center">
        <CircularProgress
          id="admin-dashboard-loading-1"
          aria-label="Memuat..."
          size="lg"
          color="primary"
        />
      </div>
    );
  }

  if (isLoadingUser || isLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center">
        <CircularProgress
          id="admin-dashboard-loading-2"
          aria-label="Memuat..."
          size="lg"
          color="primary"
        />
        <p className="text-default-500 mt-2">
          {isLoadingUser
            ? "Memuat status autentikasi..."
            : "Memuat data toko..."}
        </p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (error || !store) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-xl font-bold">Toko tidak ditemukan</h1>
          <p className="text-default-500">
            Toko "{params.toko}" tidak dapat diakses.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full min-w-screen flex-col gap-4 pb-20">
      <AdminNavbar
        title={store?.name || params.toko}
        showBackButton={false}
        withoutLeftContent={true}
        titleClassName="text-2xl"
        rightContent={
          <div className="flex items-center justify-end gap-4">
            <button
              onClick={() =>
                router.push(`/admin/${params.toko}/daftar-pesanan`)
              }
              className="flex h-6 w-6 items-center justify-center rounded-lg transition-colors hover:bg-gray-200"
              aria-label="Daftar Pesanan"
            >
              <RiHistoryLine className="text-2xl text-gray-900" />
            </button>
            <button
              onClick={() => router.push(`/admin/${params.toko}/pengaturan`)}
              className="flex h-6 w-6 items-center justify-center rounded-lg transition-colors hover:bg-gray-200"
              aria-label="Pengaturan"
            >
              <IoSettingsOutline className="text-2xl text-gray-900" />
            </button>
          </div>
        }
      />

      <MonthlyStatsCard thisMonthStats={thisMonthStats} />

      <Tabs radius="full" className="mx-auto">
        <Tab key="lists" title="Lists">
          <OrderListsTab
            orders={orders ?? []}
            toko={params.toko}
            storeId={store?.id}
          />
        </Tab>
        <Tab key="insights" title="Insights">
          <InsightsTab loyalCustomers={loyalCustomers} storeId={store?.id} />
        </Tab>
      </Tabs>
    </div>
  );
}
