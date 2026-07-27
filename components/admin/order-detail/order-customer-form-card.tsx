"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { addToast } from "@heroui/toast";
import { FiEdit3, FiExternalLink } from "react-icons/fi";

import type { OrderWithRelations } from "@/types";

interface OrderCustomerFormCardProps {
  order: OrderWithRelations;
  tokoSlug: string;
  orderId: string;
  onEdit: () => void;
}

export function OrderCustomerFormCard({
  order,
  tokoSlug,
  orderId,
  onEdit,
}: OrderCustomerFormCardProps) {
  const handleCopyCustomerLink = () => {
    const customerLink = `${location.origin}/${tokoSlug}/${order?.public_token}`;
    navigator.clipboard.writeText(customerLink);
    addToast({
      title: "Link customer berhasil disalin!",
      color: "success",
    });
  };

  const isCompleted = order?.status === "completed";

  return (
    <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
      <CardHeader className="flex items-center justify-between p-0!">
        <span className="text-[16px] font-bold">Customer Form</span>
        {!isCompleted ? (
          <Button
            color="primary"
            size="sm"
            variant="flat"
            startContent={<FiEdit3 className="text-lg" />}
            onPress={onEdit}
          >
            Edit
          </Button>
        ) : (
          <span className="text-default-400 text-xs">✓ Pesanan selesai</span>
        )}
      </CardHeader>
      <CardBody className="flex flex-col gap-4 p-0">
        <div className="flex flex-col gap-1">
          <p className="text-grey-700 text-sm font-semibold">
            {order?.orderer_name || "Tanpa Nama"}
          </p>
          <p className="text-grey-500 text-sm">{order?.orderer_phone}</p>
        </div>

        <div className="flex flex-col gap-2 pt-2 border-t border-gray-50">
          <p className="text-xs text-gray-400">Link Formulir Customer</p>
          <div
            className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-gray-50 p-3"
            onClick={handleCopyCustomerLink}
          >
            <span className="text-default-600 truncate text-sm">
              {order?.public_token}
            </span>
            <FiExternalLink className="text-md shrink-0 text-primary" />
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
