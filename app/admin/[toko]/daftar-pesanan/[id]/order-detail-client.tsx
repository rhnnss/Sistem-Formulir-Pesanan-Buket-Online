"use client";

import { Button } from "@heroui/button";
import { useDisclosure } from "@heroui/modal";
import { Spinner } from "@heroui/spinner";
import { addToast } from "@heroui/toast";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { useOrderHandlers } from "@/components/admin/order-detail/hooks/use-order-handlers";
import { useOrderImages } from "@/components/admin/order-detail/hooks/use-order-images";
import { OrderActionButtons } from "@/components/admin/order-detail/order-action-buttons";
import { OrderCustomerFormCard } from "@/components/admin/order-detail/order-customer-form-card";
import { OrderItemsCard } from "@/components/admin/order-detail/order-items-card";
import { OrderLightbox } from "@/components/admin/order-detail/order-lightbox";
import { OrderModals } from "@/components/admin/order-detail/order-modals";
import { OrderPaymentCard } from "@/components/admin/order-detail/order-payment-card";
import { OrderRecipientCard } from "@/components/admin/order-detail/order-recipient-card";
import { OrderStatusCard } from "@/components/admin/order-detail/order-status-card";
import {
  useOrderDetail,
  useUpdateOrderStatus,
} from "@/lib/hooks/use-dashboard";

export default function OrderDetailPage() {
  const params = useParams();
  const toko = params.toko as string;
  const id = params.id as string;

  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isCancelOpen,
    onOpen: onCancelOpen,
    onClose: onCancelClose,
  } = useDisclosure();

  const [shippingCostInput, setShippingCostInput] = useState("");
  const [targetStatus, setTargetStatus] = useState<string>("in_progress");

  const { data: order, isLoading, error } = useOrderDetail(id);
  const updateStatusMutation = useUpdateOrderStatus();

  const {
    lightboxState,
    handleImageClick,
    handleLightboxClose,
    handleLightboxIndexChange,
  } = useOrderImages({ order });

  const {
    handleDownloadPDF,
    handleShareImage,
    handleOpenGoogleMaps,
    handleRequestRating,
    handleEditOrder,
  } = useOrderHandlers({ order, toko, id });

  // Initialize shipping cost from order
  useEffect(() => {
    if (order?.order_deliveries?.shipping_cost !== undefined) {
      setShippingCostInput(String(order.order_deliveries.shipping_cost));
    }
  }, [order]);

  const handleStatusChange = (newStatus: string, shippingCost?: number) => {
    updateStatusMutation.mutate(
      { orderId: id, status: newStatus, shippingCost },
      {
        onSuccess: () => {
          if (
            newStatus === "in_progress" ||
            newStatus === "completed" ||
            newStatus === "cancelled"
          ) {
            const statusMessages: Record<string, { title: string }> = {
              in_progress: {
                title: "Pesanan berubah menjadi Diproses",
              },
              completed: {
                title: "Pesanan berubah menjadi Selesai",
              },
              cancelled: {
                title: "Pesanan berubah menjadi Batal",
              },
            };

            const message = statusMessages[newStatus];
            addToast({
              title: message.title,
              color: "success",
            });
            onClose();
          }
        },
        onError: () => {
          alert("Gagal mengubah status pesanan");
        },
      },
    );
  };

  const initiateStatusChange = (status: string) => {
    if (
      status === "completed" &&
      (order?.order_deliveries?.shipping_cost === 0 ||
        order?.order_deliveries?.shipping_cost === null)
    ) {
      setTargetStatus("completed");
      onOpen();
    } else if (status === "cancelled") {
      onCancelOpen();
    } else {
      handleStatusChange(status);
    }
  };

  const confirmShipping = () => {
    const cost = parseInt(shippingCostInput.replace(/[^0-9]/g, "")) || 0;
    handleStatusChange(targetStatus, cost);
  };

  const confirmCancel = () => {
    handleStatusChange("cancelled");
    onCancelClose();
  };

  if (isLoading) {
    return (
      <div className="bg-default-50 flex min-h-screen items-center justify-center">
        <Spinner size="lg" label="Sedang memuat pesanan..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-default-50 flex min-h-screen items-center justify-center p-4">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-bold">Pesanan Tidak Ditemukan</h1>
          <p className="text-default-500 mt-2 text-sm">
            {error instanceof Error
              ? error.message
              : "Gagal mengambil data pesanan"}
          </p>
          <Button
            className="mt-4"
            color="primary"
            onPress={() => window.history.back()}
          >
            Kembali
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col gap-4 pb-20">
      <AdminNavbar
        title="Detail Pesanan"
        showBackButton={true}
        rightContent={
          order?.status === "pending" || order?.status === "in_progress" ? (
            <Button
              color="danger"
              variant="light"
              onPress={() => initiateStatusChange("cancelled")}
              disabled={updateStatusMutation.isPending}
            >
              Batalkan
            </Button>
          ) : null
        }
      />

      <div className="flex w-full flex-col gap-4 px-3 pb-8">
        <OrderCustomerFormCard
          order={order}
          tokoSlug={toko}
          orderId={id}
          onEdit={handleEditOrder}
        />
        <OrderStatusCard order={order} />
        <OrderRecipientCard
          order={order}
          onOpenGoogleMaps={handleOpenGoogleMaps}
        />
        <OrderItemsCard order={order} onImageClick={handleImageClick} />
        <OrderPaymentCard order={order} />
      </div>

      <OrderActionButtons
        order={order}
        isPending={updateStatusMutation.isPending}
        onShareImage={handleShareImage}
        onStatusChange={initiateStatusChange}
        onDownloadPDF={handleDownloadPDF}
        onRequestRating={handleRequestRating}
      />

      <OrderModals
        isShippingOpen={isOpen}
        isCancelOpen={isCancelOpen}
        shippingCostInput={shippingCostInput}
        targetStatus={targetStatus}
        isPending={updateStatusMutation.isPending}
        onShippingClose={onClose}
        onCancelClose={onCancelClose}
        onShippingCostChange={setShippingCostInput}
        onConfirmShipping={confirmShipping}
        onConfirmCancel={confirmCancel}
      />

      <OrderLightbox
        order={order}
        isOpen={lightboxState.isOpen}
        currentIndex={lightboxState.currentIndex}
        onClose={handleLightboxClose}
        onIndexChange={handleLightboxIndexChange}
      />
    </div>
  );
}
