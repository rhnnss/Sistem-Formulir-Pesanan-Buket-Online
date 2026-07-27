"use client";

import { Card, CardBody } from "@heroui/card";
import Image from "next/image";
import Link from "next/link";

import { Chip } from "@/components/chip";
import {
  getOrderStatusLabel,
  getOrderStatusColor,
} from "@/lib/constants/order-status";
import { formatCurrency } from "@/lib/utils";
import { formatDate } from "@/lib/utils/format-date";
import type { OrderWithRelations } from "@/types";

type OrderCardProps = {
  order: OrderWithRelations;
  href: string;
  onImageClick?: (e: React.MouseEvent) => void;
};

export function OrderCard({ order, href, onImageClick }: OrderCardProps) {
  const resultImage = order.order_media?.find((m) => m.type === "REFERENCE");

  return (
    <>
      <Link className="w-full" href={href}>
        <Card className="w-full transition-colors hover:bg-gray-50">
          <CardBody className="p-3">
            <div className="grid grid-cols-6 gap-3">
              <div className="relative col-span-2 aspect-square h-full w-full shrink-0 overflow-hidden rounded-xl">
                <div
                  className="h-full w-full cursor-zoom-in transition-transform hover:scale-105"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (onImageClick) onImageClick(e);
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <Image
                    src={
                      resultImage?.signed_url || "/images/img-placeholder.png"
                    }
                    alt={order.bouquet_description}
                    fill
                    className="object-cover"
                    sizes="(max-width: 448px) 33vw, 148px"
                    unoptimized={!!resultImage?.signed_url}
                  />
                </div>
              </div>
              <div className="col-span-4 flex flex-1 flex-col gap-1">
                <div className="flex flex-row items-center justify-between">
                  <div className="text-grey-800 truncate font-semibold">
                    {order.order_deliveries?.recipient_name ||
                      order.orderer_name ||
                      "Tanpa Nama"}
                  </div>
                  <Chip color={getOrderStatusColor(order.status)} radius="lg">
                    {getOrderStatusLabel(order.status)}
                  </Chip>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <p className="text-grey-500 text-sm">
                      {order.event_at
                        ? formatDate(order.event_at, false, "long")
                        : "-"}
                    </p>
                    <div className="aspect-square h-auto w-1 rounded-full bg-zinc-900" />
                    <p className="text-grey-500 text-sm">
                      {order.event_at
                        ? new Date(order.event_at).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: false,
                          })
                        : "-"}
                    </p>
                  </div>

                  <p className="text-grey-600 line-clamp-2 text-sm">
                    {order.bouquet_description}
                  </p>
                </div>

                <div className="text-grey-800 items-end text-right font-bold">
                  {formatCurrency(order.selling_price)}
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </Link>
    </>
  );
}
