import { useState, useCallback } from "react";

import type { OrderWithRelations } from "@/types";

interface UseOrderImagesProps {
  order: OrderWithRelations | undefined;
}

export function useOrderImages({ order }: UseOrderImagesProps) {
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    currentIndex: 0,
  });

  type OrderMediaItem = NonNullable<OrderWithRelations["order_media"]>[number];

  const allImages =
    order?.order_media
      ?.filter((m: OrderMediaItem) => m.signed_url)
      .map((m: OrderMediaItem) => ({
        src: m.signed_url!,
        alt: `${m.type.toLowerCase()} - ${order?.bouquet_description ?? ""}`,
      })) || [];

  const handleImageClick = useCallback(() => {
    if (allImages.length === 0) return;

    const filteredMedia =
      order?.order_media?.filter((m: OrderMediaItem) => m.signed_url) || [];
    const startIndex = filteredMedia.findIndex(
      (m: OrderMediaItem) => m.type === "REFERENCE",
    );

    setLightboxState({
      isOpen: true,
      currentIndex: startIndex >= 0 ? startIndex : 0,
    });
  }, [allImages.length, order?.order_media]);

  const handleLightboxClose = useCallback(() => {
    setLightboxState({
      isOpen: false,
      currentIndex: 0,
    });
  }, []);

  const handleLightboxIndexChange = useCallback((index: number) => {
    setLightboxState((prev) => ({ ...prev, currentIndex: index }));
  }, []);

  return {
    lightboxState,
    allImages,
    handleImageClick,
    handleLightboxClose,
    handleLightboxIndexChange,
  };
}
