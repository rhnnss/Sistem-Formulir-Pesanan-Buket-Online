"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";

import { formatNumber } from "@/lib/utils";
import type { OrderWithRelations } from "@/types";

interface OrderPaymentCardProps {
  order: OrderWithRelations;
}

export function OrderPaymentCard({ order }: OrderPaymentCardProps) {
  const hasShippingCostWarning =
    order?.order_deliveries?.shipping_cost === 0 ||
    order?.order_deliveries?.shipping_cost === null;

  return (
    <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
      <CardHeader className="p-0! text-[16px] font-bold">
        Rincian Pembayaran
      </CardHeader>
      <CardBody className="flex flex-col gap-4 p-0">
        <div className="grid grid-cols-2 gap-2">
          <span className="text-default-500 text-sm">Metode Pembayaran</span>
          <span className="text-default-700 text-right text-sm">
            {order?.payment_method?.name ||
              (order?.status === "pending" ? "Belum dipilih" : "-")}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <span className="text-default-500 text-sm">Harga Jual</span>
          <span className="text-default-700 text-right text-sm">
            {formatNumber(order?.selling_price)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <span className="text-default-500 text-sm">Biaya Estimasi</span>
          <span className="text-default-700 text-right text-sm">
            {formatNumber(order?.estimated_cost)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <span className="text-default-500 text-sm">Keuntungan</span>
          <span
            className={`text-right text-sm ${(order?.profit || 0) < 0 ? "text-danger font-semibold" : "text-default-700"}`}
          >
            {formatNumber(order?.profit)}
          </span>
        </div>
        <div className="border-default-200 my-2 border-t" />
        <div className="grid grid-cols-2 gap-2">
          <span className="text-default-500 text-sm">Ongkos Kirim</span>
          <span className="text-default-700 text-right text-sm">
            {formatNumber(order?.order_deliveries?.shipping_cost || 0)}
          </span>
        </div>
        {hasShippingCostWarning && (
          <div className="mt-1 rounded-lg border border-amber-200 bg-amber-50 p-2">
            <p className="text-xs text-amber-700">
              ⚠️ Biaya ongkos kirim belum ditentukan
            </p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <span className="text-grey-700 text-sm font-bold">
            Total (Customer Bayar)
          </span>
          <span className="text-grey-700 text-right text-sm font-bold">
            {formatNumber(
              (order?.selling_price || 0) +
                (order?.order_deliveries?.shipping_cost || 0),
            )}
          </span>
        </div>
      </CardBody>
    </Card>
  );
}
