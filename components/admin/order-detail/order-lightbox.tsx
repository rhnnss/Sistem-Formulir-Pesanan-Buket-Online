"use client";

import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import "yet-another-react-lightbox/styles.css";
import type { OrderWithRelations } from "@/types";

interface OrderLightboxProps {
  order: OrderWithRelations;
  isOpen: boolean;
  currentIndex: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

export function OrderLightbox({
  order,
  isOpen,
  currentIndex,
  onClose,
  onIndexChange,
}: OrderLightboxProps) {
  type OrderMediaItem = NonNullable<OrderWithRelations["order_media"]>[number];

  const allImages =
    order?.order_media
      ?.filter((m: OrderMediaItem) => m.signed_url)
      .map((m: OrderMediaItem) => ({
        src: m.signed_url!,
        alt: `${m.type.toLowerCase()} - ${order?.bouquet_description ?? ""}`,
      })) || [];

  if (allImages.length === 0) return null;

  return (
    <Lightbox
      carousel={{
        finite: allImages.length === 1,
        preload: 2,
      }}
      close={onClose}
      controller={{
        closeOnBackdropClick: true,
        closeOnPullDown: true,
        closeOnPullUp: true,
      }}
      index={currentIndex}
      on={{
        view: ({ index }) => onIndexChange(index),
      }}
      open={isOpen}
      plugins={[Zoom]}
      slides={allImages}
      zoom={{
        doubleClickMaxStops: 2,
        maxZoomPixelRatio: 3,
        scrollToZoom: true,
        zoomInMultiplier: 2,
      }}
    />
  );
}
