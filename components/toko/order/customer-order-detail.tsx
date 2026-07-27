"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import Image from "next/image";
import { useState } from "react";
import { FiMessageCircle, FiCopy, FiPlus, FiStar } from "react-icons/fi";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import "yet-another-react-lightbox/styles.css";

import { Chip } from "@/components/chip";
import {
  getOrderStatusColor,
  getOrderStatusLabel,
} from "@/lib/constants/order-status";
import { formatDate, formatNumber } from "@/lib/utils";
import type { OrderWithRelations } from "@/types";

interface CustomerOrderDetailProps {
  order: OrderWithRelations;
  tokoName: string;
}

export function CustomerOrderDetail({
  order,
  tokoName,
}: CustomerOrderDetailProps) {
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    currentIndex: 0,
  });
  const [copyFeedback, setCopyFeedback] = useState(false);

  type OrderMediaItem = NonNullable<OrderWithRelations["order_media"]>[number];

  const resultImage = order?.order_media?.find(
    (m: OrderMediaItem) => m.type === "REFERENCE",
  );

  const allImages =
    order?.order_media
      ?.filter((m: OrderMediaItem) => m.signed_url)
      .map((m: OrderMediaItem) => ({
        src: m.signed_url!,
        alt: `${m.type.toLowerCase()} - ${order?.bouquet_description ?? ""}`,
      })) || [];

  const hasImages = allImages.length > 0;

  const handleImageClick = () => {
    if (!hasImages) return;

    const filteredMedia =
      order?.order_media?.filter((m: OrderMediaItem) => m.signed_url) || [];
    const startIndex = filteredMedia.findIndex(
      (m: OrderMediaItem) => m.type === "REFERENCE",
    );

    setLightboxState({
      isOpen: true,
      currentIndex: startIndex >= 0 ? startIndex : 0,
    });
  };

  const totalAmount =
    (order?.selling_price || 0) + (order?.order_deliveries?.shipping_cost || 0);

  const handleCopyOrderText = () => {
    const orderText = `
Detail Pesanan #${order?.id}

📦 Pesanan: ${order?.bouquet_description || "-"}
💬 Catatan: ${order?.special_request || "-"}
👤 Penerima: ${order?.order_deliveries?.recipient_name} (${order?.order_deliveries?.recipient_phone})
📍 Alamat: ${order?.order_deliveries?.delivery_address}
📅 Tanggal: ${order?.event_at ? formatDate(order.event_at) : "-"}
💳 Metode: ${order?.payment_method?.name || "-"}
💰 Total: ${formatNumber(totalAmount)}
    `.trim();

    navigator.clipboard.writeText(orderText).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    });
  };

  return (
    <div className="relative flex w-full flex-col gap-4 px-3 py-6 pb-32">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-grey-800 text-2xl font-bold">Detail Pesanan</h1>
        <p className="text-grey-500 text-xs">{tokoName}</p>
      </div>

      {/* Status Card */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="p-0! text-[16px] font-bold">
          <Chip color={getOrderStatusColor(order.status)} radius="sm">
            {getOrderStatusLabel(order.status)}
          </Chip>
        </CardHeader>
        <CardBody className="flex flex-col gap-3 p-0">
          <div className="grid grid-cols-2 gap-2">
            <span className="text-default-500 text-xs">No. Pesanan</span>
            <span className="text-default-700 text-right font-mono text-sm font-semibold">
              {order?.id}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-default-500 text-xs">Tanggal Pesan</span>
            <span className="text-default-700 text-right text-sm">
              {formatDate(order?.order_date)}
            </span>
          </div>
        </CardBody>
      </Card>

      {/* Order Details Card - Only show if has images */}
      {hasImages && (
        <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="p-0! text-[16px] font-bold">
            Foto Pesanan
          </CardHeader>
          <CardBody className="flex flex-col gap-4 p-0">
            <button
              className="relative aspect-square h-[80px] w-[80px] flex-shrink-0 cursor-zoom-in overflow-hidden rounded-2xl transition-all hover:scale-105 hover:shadow-md active:scale-95"
              onClick={handleImageClick}
              type="button"
              title="Klik untuk lihat gambar lebih besar"
            >
              <Image
                src={resultImage?.signed_url || "/images/img-placeholder.png"}
                alt={order?.bouquet_description ?? "Gambar pesanan"}
                fill
                className="object-cover"
              />
            </button>
            <p className="text-grey-500 text-xs">
              💡 Ketuk gambar untuk melihat detail lebih jelas
            </p>
          </CardBody>
        </Card>
      )}

      {/* Bouquet & Request Card */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="p-0! text-[16px] font-bold">
          Daftar Pesanan
        </CardHeader>
        <CardBody className="flex flex-col gap-4 p-0">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <p className="text-grey-500 text-xs font-semibold uppercase">
                Bouquet
              </p>
              <p className="text-grey-700 text-sm">
                {order?.bouquet_description || "-"}
              </p>
            </div>
            {order?.special_request && (
              <div className="flex flex-col gap-1">
                <p className="text-grey-500 text-xs font-semibold uppercase">
                  Catatan Khusus
                </p>
                <p className="text-grey-700 text-sm">
                  {order?.special_request}
                </p>
              </div>
            )}
          </div>

          {order?.greeting_card_enabled && order?.greeting_card_message && (
            <div className="flex flex-col gap-2 rounded-2xl border border-blue-100 bg-blue-50 p-3">
              <p className="text-xs font-semibold text-blue-600 uppercase">
                💌 Kartu Ucapan
              </p>
              <p className="text-sm text-blue-900">
                "{order.greeting_card_message}"
              </p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Recipient Card */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="p-0! text-[16px] font-bold">
          Pengiriman ke
        </CardHeader>
        <CardBody className="flex flex-col gap-4 p-0">
          <div className="flex flex-col gap-2">
            <div>
              <p className="text-grey-500 text-xs font-semibold uppercase">
                Penerima
              </p>
              <p className="text-grey-700 text-sm font-semibold">
                {order?.order_deliveries?.recipient_name}
              </p>
              <p className="text-grey-500 text-xs">
                {order?.order_deliveries?.recipient_phone}
              </p>
            </div>
            <div>
              <p className="text-grey-500 text-xs font-semibold uppercase">
                Alamat
              </p>
              <p className="text-grey-700 text-sm">
                {order?.order_deliveries?.delivery_address}
              </p>
            </div>
          </div>

          <div className="border-default-200 my-1 border-t" />

          <div className="grid grid-cols-2 gap-2">
            <span className="text-default-500 text-xs">Tanggal Pengiriman</span>
            <span className="text-default-700 text-right text-sm font-semibold">
              {order?.event_at ? formatDate(order.event_at) : "-"}
            </span>
          </div>
        </CardBody>
      </Card>

      {/* Payment Summary Card */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="p-0! text-[16px] font-bold">
          Rincian Pembayaran
        </CardHeader>
        <CardBody className="flex flex-col gap-3 p-0">
          <div className="flex items-center justify-between">
            <span className="text-default-500 text-xs">Harga Bouquet</span>
            <span className="text-default-700 text-sm font-semibold">
              {formatNumber(order?.selling_price || 0)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-default-500 text-xs">Ongkos Kirim</span>
            <span className="text-default-700 text-sm font-semibold">
              {formatNumber(order?.order_deliveries?.shipping_cost || 0)}
            </span>
          </div>

          {order?.order_deliveries?.shipping_cost === 0 ||
          order?.order_deliveries?.shipping_cost === null ? (
            <div className="mt-1 rounded-xl border border-amber-200 bg-amber-50 p-2">
              <p className="text-xs text-amber-700">
                ⚠️ Biaya ongkos kirim belum ditentukan
              </p>
            </div>
          ) : null}

          <div className="border-default-200 my-2 border-t" />

          <div className="flex items-center justify-between">
            <span className="text-grey-700 text-sm font-bold">Total Bayar</span>
            <span className="text-primary text-right text-lg font-bold">
              {formatNumber(totalAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-grey-500 text-xs">Metode Pembayaran</span>
            <span className="text-default-700 bg-grey-100 rounded-lg px-2 py-1 text-xs">
              {order?.payment_method?.name || "-"}
            </span>
          </div>
        </CardBody>
      </Card>

      {/* Rating Section - Show only when order is completed */}
      {order?.status === "completed" && (
        <Card className="gap-4 rounded-3xl border border-amber-100 bg-amber-50 px-3 py-4.5 shadow-none">
          <CardHeader className="p-0! text-[16px] font-bold text-amber-900">
            ⭐ Bagaimana Pengalaman Anda?
          </CardHeader>
          <CardBody className="flex flex-col gap-3 p-0">
            <p className="text-sm text-amber-800">
              Kami sangat menghargai feedback Anda! Jika Anda puas dengan
              layanan kami, mohon berikan rating di Google Maps. Ini membantu
              kami terus meningkatkan kualitas layanan.
            </p>
            <p className="text-xs font-semibold text-amber-700">
              💬 Ceritakan pengalaman Anda kepada calon pelanggan lain
            </p>
          </CardBody>
        </Card>
      )}

      {/* Action Buttons - Sticky Footer */}
      <div className="fixed right-0 bottom-0 left-0 mx-auto flex max-w-md flex-col gap-3 border-t border-gray-100 bg-white p-3">
        {/* Top Row - Chat & Copy */}
        <div className="flex gap-2">
          <Button
            isIconOnly
            className="h-12 flex-1 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100"
            onClick={() => {
              // Open WhatsApp or chat
              window.open("https://wa.me", "_blank");
            }}
            title="Buka chat"
          >
            <FiMessageCircle className="text-xl" />
          </Button>
          <Button
            isIconOnly
            className="h-12 flex-1 rounded-xl bg-green-50 text-green-600 hover:bg-green-100"
            onClick={handleCopyOrderText}
            title="Salin detail pesanan"
          >
            <FiCopy className="text-xl" />
          </Button>
        </div>

        {/* Copy Feedback */}
        {copyFeedback && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-center text-xs text-green-700">
            ✓ Berhasil disalin!
          </div>
        )}

        {/* Primary CTA - Create Another Order */}
        <Button
          className="bg-primary hover:bg-primary-600 h-12 w-full rounded-xl text-sm font-semibold text-white"
          onPress={() => {
            if (order?.status === "completed") {
              // Open Google Maps for store rating
              if (order?.store?.google_maps_url) {
                window.open(order.store.google_maps_url, "_blank");
              } else {
                // Fallback: search for store on Google Maps
                const storeName = encodeURIComponent(order?.store?.name || "");
                window.open(
                  `https://www.google.com/maps/search/${storeName}`,
                  "_blank",
                );
              }
            } else {
              // Navigate back to create new order
              window.history.back();
            }
          }}
        >
          {order?.status === "completed" ? (
            <>
              <FiStar className="text-lg" />
              Beri Rating di Google Maps
            </>
          ) : (
            <>
              <FiPlus className="text-lg" />
              Buat Pesanan Lainnya
            </>
          )}
        </Button>
      </div>

      {/* Lightbox */}
      {hasImages && (
        <Lightbox
          carousel={{
            finite: allImages.length === 1,
            preload: 2,
          }}
          close={() =>
            setLightboxState({
              isOpen: false,
              currentIndex: 0,
            })
          }
          controller={{
            closeOnBackdropClick: true,
            closeOnPullDown: true,
            closeOnPullUp: true,
          }}
          index={lightboxState.currentIndex}
          on={{
            view: ({ index }) =>
              setLightboxState((prev) => ({ ...prev, currentIndex: index })),
          }}
          open={lightboxState.isOpen}
          plugins={[Zoom]}
          slides={allImages}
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
