"use client";

import { Button } from "@heroui/button";
import { BiCheckDouble } from "react-icons/bi";
import { FiDownload, FiShare2 } from "react-icons/fi";
import { TbFileInvoice } from "react-icons/tb";

import type { OrderWithRelations } from "@/types";

interface OrderActionButtonsProps {
  order: OrderWithRelations;
  isPending: boolean;
  onShareImage: () => void;
  onStatusChange: (status: string) => void;
  onDownloadPDF: () => void;
  onRequestRating: () => void;
}

export function OrderActionButtons({
  order,
  isPending,
  onShareImage,
  onStatusChange,
  onDownloadPDF,
  onRequestRating,
}: OrderActionButtonsProps) {
  const status = order?.status;

  return (
    <div className="border-default-200 fixed right-0 bottom-0 left-0 z-30 border-t bg-white p-4">
      <div className="mx-auto flex max-w-screen-md gap-3">
        {status === "pending" && (
          <>
            <Button
              color="default"
              variant="bordered"
              onPress={onShareImage}
              fullWidth
              size="lg"
            >
              <TbFileInvoice className="text-grey-700 text-xl" />
              <span>Kirim Invoice</span>
            </Button>
            <Button
              color="primary"
              onPress={() => onStatusChange("confirmed")}
              disabled={isPending}
              fullWidth
              size="lg"
            >
              <BiCheckDouble className="text-xl" />
              <span>Sudah Bayar</span>
            </Button>
          </>
        )}

        {status === "confirmed" && (
          <>
            <Button
              color="default"
              variant="bordered"
              onPress={onShareImage}
              fullWidth
              size="lg"
            >
              <TbFileInvoice className="text-grey-700 text-xl" />
              <span>Kirim Invoice</span>
            </Button>
            <Button
              color="primary"
              onPress={() => onStatusChange("in_progress")}
              disabled={isPending}
              fullWidth
              size="lg"
            >
              <span>Mulai Kerjakan</span>
            </Button>
          </>
        )}

        {status === "in_progress" && (
          <>
            <Button
              color="default"
              variant="bordered"
              onPress={onShareImage}
              fullWidth
              size="lg"
            >
              <TbFileInvoice className="text-grey-700 text-xl" />
              <span>Kirim Invoice</span>
            </Button>
            <Button
              color="primary"
              className="text-white"
              onPress={() => onStatusChange("completed")}
              disabled={isPending}
              fullWidth
              size="lg"
              startContent={<BiCheckDouble className="text-2xl" />}
            >
              <span>Selesai</span>
            </Button>
          </>
        )}

        {status === "completed" && (
          <>
            <Button
              color="default"
              variant="bordered"
              onPress={onDownloadPDF}
              fullWidth
              size="lg"
              startContent={<FiDownload className="text-2xl" />}
            >
              <span>Unduh PDF</span>
            </Button>
            <Button
              color="primary"
              onPress={onRequestRating}
              fullWidth
              size="lg"
              startContent={<FiShare2 className="text-2xl" />}
              disabled={!order?.store?.google_maps_url}
            >
              <span>Minta Rating</span>
            </Button>
          </>
        )}

        {status === "cancelled" && (
          <>
            <Button
              color="default"
              variant="bordered"
              onPress={onDownloadPDF}
              fullWidth
              size="lg"
              startContent={<FiDownload className="text-2xl" />}
            >
              <span>Unduh PDF</span>
            </Button>
            <Button
              color="primary"
              onPress={onShareImage}
              fullWidth
              size="lg"
              startContent={<TbFileInvoice className="text-xl" />}
            >
              <span>Kirim Invoice</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
