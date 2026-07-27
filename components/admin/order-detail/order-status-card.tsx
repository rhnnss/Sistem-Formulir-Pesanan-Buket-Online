"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";
import { addToast } from "@heroui/toast";
import { RiFileCopy2Line } from "react-icons/ri";

import { Chip } from "@/components/chip";
import {
  getOrderStatusColor,
  getOrderStatusLabel,
} from "@/lib/constants/order-status";
import { formatDate } from "@/lib/utils";
import type { OrderWithRelations } from "@/types";

interface OrderStatusCardProps {
  order: OrderWithRelations;
}

export function OrderStatusCard({ order }: OrderStatusCardProps) {
  const handleCopyOrderId = () => {
    navigator.clipboard.writeText(order?.id || "");
    addToast({
      title: "Order ID berhasil disalin!",
      color: "success",
    });
  };

  const handleCopyOrdererPhone = () => {
    navigator.clipboard.writeText(order?.orderer_phone || "");
    addToast({
      title: "Nomor pemesan berhasil disalin!",
      color: "success",
    });
  };

  return (
    <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
      <CardHeader className="p-0! text-[16px] font-bold">
        <Chip color={getOrderStatusColor(order.status)} radius="sm">
          {getOrderStatusLabel(order.status)}
        </Chip>
      </CardHeader>
      <CardBody className="flex flex-col gap-4 p-0">
        <div className="flex flex-col items-start">
          <div className="flex flex-col justify-start gap-2">
            <p className="text-default-500 text-sm">No. Pesanan:</p>
            <div
              className="flex cursor-pointer items-center gap-2"
              onClick={handleCopyOrderId}
            >
              <span className="text-default-700 text-right text-sm">
                {order?.id}
              </span>
              <RiFileCopy2Line className="text-md text-grey-800" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <span className="text-default-500 text-sm">Tanggal Pembelian</span>
          <span className="text-default-700 text-right text-sm">
            {formatDate(order?.order_date)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <span className="text-default-500 text-sm">Tanggal Pengiriman</span>
          <span className="text-default-700 text-right text-sm">
            {order?.event_at ? formatDate(order?.event_at) : "-"}
          </span>
        </div>
        {(order?.orderer_name || order?.orderer_phone) && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <span className="text-default-500 text-sm">Nama Pemesan</span>
              <span className="text-default-700 text-right text-sm">
                {order?.orderer_name || "-"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <span className="text-default-500 text-sm">Nomor Telepon</span>
              <div
                className="flex cursor-pointer items-center justify-end gap-2"
                onClick={handleCopyOrdererPhone}
              >
                <span className="text-default-700 text-right text-sm">
                  {order?.orderer_phone || "-"}
                </span>
                <RiFileCopy2Line className="text-md text-grey-800" />
              </div>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}
