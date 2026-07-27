"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";
import Image from "next/image";

import type { OrderWithRelations } from "@/types";

interface OrderItemsCardProps {
  order: OrderWithRelations;
  onImageClick: () => void;
}

export function OrderItemsCard({ order, onImageClick }: OrderItemsCardProps) {
  type OrderMediaItem = NonNullable<OrderWithRelations["order_media"]>[number];

  const resultImage = order?.order_media?.find(
    (m: OrderMediaItem) => m.type === "REFERENCE",
  );

  return (
    <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
      <CardHeader className="p-0! text-[16px] font-bold">Pesanan</CardHeader>
      <CardBody className="flex flex-col gap-4 p-0">
        <div className="flex items-center gap-2">
          <button
            className="relative aspect-square h-[56px] w-[56px] flex-shrink-0 cursor-zoom-in overflow-hidden rounded-xl transition-transform hover:scale-105"
            onClick={onImageClick}
            type="button"
          >
            <Image
              src={resultImage?.signed_url || "/images/img-placeholder.png"}
              alt={order?.bouquet_description ?? "Gambar pesanan"}
              fill
              className="object-cover"
              sizes="56px"
              unoptimized={!!resultImage?.signed_url}
            />
          </button>
          <div className="flex flex-col gap-1 text-sm">
            <h3 className="text-grey-700 text-xs font-semibold">
              {order?.bouquet_description || "-"}
            </h3>
            <p className="text-grey-500 text-sm">
              {order?.special_request || "-"}
            </p>
          </div>
        </div>

        <div className="bg-grey-50 flex flex-col items-center gap-2 rounded-2xl p-3">
          <h3 className="text-grey-500 text-sm">Kartu Ucapan</h3>
          <p className="text-grey-700 text-sm">
            {order?.greeting_card_message || "-"}
          </p>
        </div>
      </CardBody>
    </Card>
  );
}
