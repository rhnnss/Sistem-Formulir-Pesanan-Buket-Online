"use client";

import { CircularProgress } from "@heroui/progress";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { IoSearchSharp } from "react-icons/io5";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import "yet-another-react-lightbox/styles.css";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { OrderCard } from "@/components/admin/order-card";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants/order-status";
import { useOrders } from "@/lib/hooks/use-dashboard";
import { useOrdersLightbox } from "@/lib/hooks/use-orders-lightbox";
import { useStoreIdBySlug } from "@/lib/hooks/use-stores";

export default function DaftarPesananPage() {
  const params = useParams();
  const toko = params.toko as string;
  const router = useRouter();
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "all">(
    "all",
  );

  const { data: storeId } = useStoreIdBySlug(toko);
  const { data: orders, isLoading } = useOrders(
    storeId ?? undefined,
    selectedStatus,
  );

  const { slides, isOpen, index, setIndex, close, handleImageClick } =
    useOrdersLightbox(orders ?? []);

  return (
    <div className="relative flex min-h-screen w-full flex-col gap-4">
      <AdminNavbar
        title="Daftar Pesanan"
        showBackButton
        rightContent={
          <div className="flex items-center justify-end gap-4">
            <div
              onClick={() =>
                router.push(`/admin/${toko}/daftar-pesanan/pencarian`)
              }
            >
              <IoSearchSharp className="text-2xl text-gray-900" />
            </div>
          </div>
        }
      />

      <div className="flex w-full flex-col gap-4 px-3 pb-6">
        {/* Status Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedStatus("all")}
            className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              selectedStatus === "all"
                ? "bg-gray-900 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Semua
          </button>
          {ORDER_STATUSES.filter((s) =>
            [
              "pending",
              "confirmed",
              "in_progress",
              "completed",
              "cancelled",
            ].includes(s.value),
          ).map((status) => (
            <button
              type="button"
              key={status.value}
              onClick={() => setSelectedStatus(status.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                selectedStatus === status.value
                  ? "bg-gray-900 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {status.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <div className="flex flex-col gap-3">
          {isLoading ? (
            <div className="flex min-h-100 items-center justify-center">
              <CircularProgress size="lg" color="primary" />
            </div>
          ) : orders && orders.length > 0 ? (
            orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                href={`/admin/${toko}/daftar-pesanan/${order.id}`}
                onImageClick={handleImageClick(order.id)}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <span className="text-grey-500">
                {selectedStatus === "all"
                  ? "Belum ada pesanan"
                  : `Belum ada pesanan dengan status "${
                      ORDER_STATUSES.find((s) => s.value === selectedStatus)
                        ?.label || selectedStatus
                    }"`}
              </span>
            </div>
          )}
        </div>
      </div>

      {slides.length > 0 && (
        <Lightbox
          carousel={{ finite: slides.length === 1, preload: 3 }}
          close={close}
          controller={{
            closeOnBackdropClick: true,
            closeOnPullDown: true,
            closeOnPullUp: true,
          }}
          index={index}
          on={{ view: ({ index: i }) => setIndex(i) }}
          open={isOpen}
          plugins={[Zoom]}
          slides={slides}
          zoom={{
            doubleClickMaxStops: 2,
            maxZoomPixelRatio: 3,
            scrollToZoom: true,
            zoomInMultiplier: 2,
          }}
        />
      )}
    </div>
  );
}
