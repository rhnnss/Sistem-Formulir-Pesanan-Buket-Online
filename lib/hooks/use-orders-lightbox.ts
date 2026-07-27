import { useState } from "react";

import type { OrderWithRelations } from "@/types";

type LightboxSlide = {
  src: string;
  alt: string;
};

/**
 * Builds a shared lightbox state for a flat list of orders.
 * All order images are merged into a single `slides` array so the user
 * can navigate across every order's images with the next/prev arrows.
 */
export function useOrdersLightbox(orders: OrderWithRelations[]) {
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);

  // Build per-order image data
  const orderImageData = orders.map((order) => {
    const slides: (LightboxSlide & { imageType: string })[] =
      order.order_media
        ?.filter((m) => m.signed_url)
        .map((m) => ({
          src: m.signed_url!,
          alt: `${m.type.toLowerCase()} - ${order.bouquet_description}`,
          imageType: m.type,
        })) || [];

    return { orderId: order.id, slides };
  });

  // Accumulate global start index per order
  let globalOffset = 0;
  const orderOffsets: Record<string, number> = {};
  for (const item of orderImageData) {
    orderOffsets[item.orderId] = globalOffset;
    globalOffset += item.slides.length;
  }

  // Flat slides array passed to <Lightbox />
  const slides: LightboxSlide[] = orderImageData.flatMap((item) =>
    item.slides.map((s) => ({ src: s.src, alt: s.alt })),
  );

  /**
   * Returns an onClick handler for a specific order's thumbnail.
   * Opens the lightbox positioned at that order's REFERENCE image (or first image).
   */
  const handleImageClick = (orderId: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const orderData = orderImageData.find((o) => o.orderId === orderId);
    if (!orderData || orderData.slides.length === 0) return;

    const offset = orderOffsets[orderId] ?? 0;
    const refIdx = orderData.slides.findIndex(
      (s) => s.imageType === "REFERENCE",
    );
    const startIndex = offset + (refIdx >= 0 ? refIdx : 0);

    setIndex(startIndex);
    setIsOpen(true);
  };

  return {
    slides,
    isOpen,
    index,
    setIndex,
    close: () => setIsOpen(false),
    handleImageClick,
  };
}
