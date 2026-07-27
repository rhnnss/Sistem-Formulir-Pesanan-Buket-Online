import { addToast } from "@heroui/toast";
import { useRouter } from "next/navigation";

import { useSettingsStore } from "@/lib/store/settings-store";
import { createWhatsAppUrl, formatPhoneForWA } from "@/lib/utils";
import { ensureValidEncoding } from "@/lib/utils/string";
import type { OrderWithRelations } from "@/types";

interface UseOrderHandlersProps {
  order: OrderWithRelations | undefined;
  toko: string;
  id: string;
}

export function useOrderHandlers({ order, toko, id }: UseOrderHandlersProps) {
  const router = useRouter();
  const { templates } = useSettingsStore();

  const handleDownloadPDF = () => {
    const invoiceUrl = `/admin/${toko}/daftar-pesanan/${id}/invoice?download=pdf&status=${order?.status || "pending"}`;
    router.push(invoiceUrl);
  };

  const handleShareImage = () => {
    const customerName = encodeURIComponent(
      order?.order_deliveries?.recipient_name || "",
    );
    const customerPhone = formatPhoneForWA(
      order?.order_deliveries?.recipient_phone || "",
    );
    const invoiceUrl = `/admin/${toko}/daftar-pesanan/${id}/invoice?copy=true&status=${order?.status || "pending"}&customerName=${customerName}&customerPhone=${customerPhone}`;
    router.push(invoiceUrl);
  };

  const handleOpenGoogleMaps = () => {
    if (order?.order_deliveries?.location_url) {
      window.open(order.order_deliveries.location_url, "_blank");
    } else if (
      order?.order_deliveries?.delivery_latitude &&
      order?.order_deliveries?.delivery_longitude
    ) {
      const mapsUrl = `https://www.google.com/maps?q=${order.order_deliveries.delivery_latitude},${order.order_deliveries.delivery_longitude}`;
      window.open(mapsUrl, "_blank");
    } else {
      addToast({ title: "Lokasi tidak tersedia", color: "danger" });
    }
  };

  const handleShareShipping = () => {
    const targetPhone = formatPhoneForWA(
      order?.order_deliveries?.recipient_phone || "",
    );
    if (!targetPhone) {
      addToast({ title: "Nomor telepon tidak tersedia", color: "danger" });
      return;
    }
    const customerLink = `${location.origin}/${toko}/${order?.public_token}`;
    const message = templates.shippingMessage
      .replace(
        /#customer-name/g,
        ensureValidEncoding(order?.order_deliveries?.recipient_name || ""),
      )
      .replace(/#order-id/g, ensureValidEncoding(order?.id || ""))
      .replace(/#toko-name/g, ensureValidEncoding(order?.store?.name || ""))
      .replace(/#order-link/g, customerLink);

    const url = createWhatsAppUrl(targetPhone, message);
    window.open(url, "_blank");
  };

  const handleRequestRating = () => {
    const targetPhone = formatPhoneForWA(
      order?.order_deliveries?.recipient_phone || "",
    );
    if (!targetPhone) {
      addToast({ title: "Nomor telepon tidak tersedia", color: "danger" });
      return;
    }

    const ratingLink = order?.store?.google_maps_url || "";
    const customerName = order?.order_deliveries?.recipient_name || "Pelanggan";
    const storeName = order?.store?.name || "Toko";

    const message = `Halo ${customerName}! 🌸\n\nTerima kasih telah memesan di ${storeName}. Kami sangat menghargai kepercayaan Anda.\n\nBisakah Anda memberikan rating untuk pesanan ini? Feedback Anda sangat membantu kami meningkatkan layanan.\n\n⭐ Berikan Rating di Google Maps: ${ratingLink}\n\nTerima kasih! 💐`;

    const url = createWhatsAppUrl(targetPhone, message);
    window.open(url, "_blank");
  };

  const handleEditOrder = () => {
    router.push(`/admin/${toko}/daftar-pesanan/${id}/edit`);
  };

  return {
    handleDownloadPDF,
    handleShareImage,
    handleOpenGoogleMaps,
    handleShareShipping,
    handleRequestRating,
    handleEditOrder,
  };
}
