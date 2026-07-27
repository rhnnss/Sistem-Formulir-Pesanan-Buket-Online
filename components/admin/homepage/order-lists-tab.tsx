"use client";

import { Switch } from "@heroui/switch";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import "yet-another-react-lightbox/styles.css";

import { OrderCard } from "@/components/admin/order-card";
import { useOrdersLightbox } from "@/lib/hooks/use-orders-lightbox";
import { formatCurrency } from "@/lib/utils";
import type { OrderGroup } from "@/types/dashboard";
import type { OrderWithRelations } from "@/types/order";

type OrderListsTabProps = {
  orders: OrderGroup[];
  toko: string;
  storeId?: string;
};

export function OrderListsTab({ orders, toko, storeId }: OrderListsTabProps) {
  const [prioritizeActive, setPrioritizeActive] = useState(true);

  const activeStatuses = ["pending", "confirmed", "in_progress"];

  const activeOrders = orders
    .flatMap((group) => group.orders)
    .filter((order) => activeStatuses.includes(order.status))
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

  const historyGroups = orders
    .map((group) => ({
      ...group,
      orders: group.orders.filter(
        (order) => !activeStatuses.includes(order.status),
      ),
    }))
    .filter((group) => group.orders.length > 0);

  // Flat list of all displayed orders (order matches visual render order)
  const displayedOrders = prioritizeActive
    ? [...activeOrders, ...historyGroups.flatMap((group) => group.orders)]
    : orders.flatMap((group) => group.orders);

  const { slides, isOpen, index, setIndex, close, handleImageClick } =
    useOrdersLightbox(displayedOrders as OrderWithRelations[]);

  return (
    <div className="flex flex-col gap-4 px-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Daftar Pesanan</h2>
        <Switch
          isSelected={prioritizeActive}
          onValueChange={setPrioritizeActive}
          size="sm"
        >
          <span className="text-default-500 text-sm">Prioritaskan Aktif</span>
        </Switch>
      </div>

      {prioritizeActive ? (
        <>
          {/* Active Orders Section */}
          {activeOrders.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="bg-primary h-2 w-2 rounded-full" />
                <h3 className="text-default-500 text-sm font-semibold">
                  Pesanan Berlangsung ({activeOrders.length})
                </h3>
              </div>
              <div className="flex flex-col gap-3">
                {activeOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order as OrderWithRelations}
                    href={`/admin/${toko}/daftar-pesanan/${order.id}`}
                    onImageClick={handleImageClick(order.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* History Section */}
          {historyGroups.length > 0 ? (
            <div className="flex flex-col gap-3 pt-4">
              <div className="flex items-center gap-2">
                <div className="bg-default-300 h-2 w-2 rounded-full" />
                <h3 className="text-default-500 text-sm font-semibold">
                  Riwayat Pesanan
                </h3>
              </div>
              {historyGroups.map((group) => (
                <div
                  key={`${group.year}-${group.month}`}
                  className="flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between rounded-xl bg-gray-100 px-4 py-3">
                    <h3 className="text-grey-800 text-lg font-bold">
                      {group.monthYear}
                    </h3>
                    <p className="text-grey-600 text-lg font-bold">
                      {formatCurrency(group.totalRevenue)}
                    </p>
                  </div>

                  {group.orders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      href={`/admin/${toko}/daftar-pesanan/${order.id}`}
                      onImageClick={handleImageClick(order.id)}
                    />
                  ))}
                </div>
              ))}
            </div>
          ) : activeOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <span className="text-grey-500">Belum ada pesanan</span>
            </div>
          ) : null}
        </>
      ) : // Original View
      orders && orders.length > 0 ? (
        orders.map((group) => (
          <div
            key={`${group.year}-${group.month}`}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center justify-between rounded-xl bg-gray-100 px-4 py-3">
              <h3 className="text-grey-800 text-lg font-bold">
                {group.monthYear}
              </h3>
              <p className="text-grey-600 text-lg font-bold">
                {formatCurrency(group.totalRevenue)}
              </p>
            </div>

            {group.orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                href={`/admin/${toko}/daftar-pesanan/${order.id}`}
                onImageClick={handleImageClick(order.id)}
              />
            ))}
          </div>
        ))
      ) : (
        <div className="flex flex-col items-center justify-center py-12">
          <span className="text-grey-500">Belum ada pesanan</span>
        </div>
      )}

      {/* Shared Lightbox – satu instance untuk semua order */}
      {slides.length > 0 && (
        <Lightbox
          carousel={{
            finite: slides.length === 1,
            preload: 3,
          }}
          close={close}
          controller={{
            closeOnBackdropClick: true,
            closeOnPullDown: true,
            closeOnPullUp: true,
          }}
          index={index}
          on={{
            view: ({ index: i }) => setIndex(i),
          }}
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
