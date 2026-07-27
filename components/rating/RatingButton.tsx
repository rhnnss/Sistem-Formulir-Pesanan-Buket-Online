"use client";

import { Button } from "@heroui/button";
import { MessageCircle, Star } from "lucide-react";
import { useState } from "react";

import { generateRatingWhatsAppUrl } from "@/lib/utils/rating-link";

interface RatingButtonProps {
  orderId: string;
  customerName: string;
  customerPhone: string;
  storeName: string;
  googleMapsUrl?: string | null;
  variant?: "solid" | "bordered" | "flat" | "faded" | "shadow" | "bordered";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  className?: string;
}

export function RatingButton({
  orderId,
  customerName,
  customerPhone,
  storeName,
  googleMapsUrl,
  variant = "flat",
  size = "md",
  fullWidth = false,
  className = "",
}: RatingButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSendRatingLink = async () => {
    try {
      setIsLoading(true);

      const ratingLink = googleMapsUrl || "";
      const waUrl = generateRatingWhatsAppUrl({
        customerPhone,
        customerName,
        storeName,
        ratingLink,
      });

      // Open WhatsApp
      window.open(waUrl, "_blank");
    } catch (error) {
      console.error("Error sending rating link:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      isIconOnly={size === "sm"}
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      className={className}
      isLoading={isLoading}
      isDisabled={!googleMapsUrl}
      onPress={handleSendRatingLink}
      startContent={size !== "sm" && <Star className="h-4 w-4" />}
      endContent={size !== "sm" && <MessageCircle className="h-4 w-4" />}
    >
      {size === "sm" ? <Star className="h-4 w-4" /> : "Minta Rating"}
    </Button>
  );
}
