"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";
import { FiExternalLink } from "react-icons/fi";

import type { OrderWithRelations } from "@/types";

interface OrderRecipientCardProps {
  order: OrderWithRelations;
  onOpenGoogleMaps: () => void;
}

export function OrderRecipientCard({
  order,
  onOpenGoogleMaps,
}: OrderRecipientCardProps) {
  const hasLocation =
    order?.order_deliveries?.location_url ||
    (order?.order_deliveries?.delivery_latitude &&
      order?.order_deliveries?.delivery_longitude);

  return (
    <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
      <CardHeader className="p-0! text-[16px] font-bold">Penerima</CardHeader>
      <CardBody className="flex flex-col gap-4 p-0">
        <div className="flex flex-col gap-1">
          <p className="text-grey-700 text-sm">
            {order?.order_deliveries?.recipient_name || "Belum diisi"}{" "}
            <span className="text-grey-500">
              {order?.order_deliveries?.recipient_phone}
            </span>
          </p>
          <p className="text-grey-500 text-sm">
            {order?.order_deliveries?.delivery_address || "Alamat belum diisi"}
          </p>
        </div>
        {hasLocation && (
          <div
            className="flex cursor-pointer items-center gap-2 self-end"
            onClick={onOpenGoogleMaps}
          >
            <span className="text-primary text-sm">Buka di Google Maps</span>
            <FiExternalLink className="text-md text-primary" />
          </div>
        )}
      </CardBody>
    </Card>
  );
}
