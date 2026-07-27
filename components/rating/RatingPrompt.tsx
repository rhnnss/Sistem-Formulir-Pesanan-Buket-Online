"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { motion } from "framer-motion";
import { MessageCircle, Star } from "lucide-react";
import { useState } from "react";

import { generateRatingWhatsAppUrl } from "@/lib/utils/rating-link";

interface RatingPromptProps {
  orderId: string;
  customerName: string;
  customerPhone: string;
  storeName: string;
  googleMapsUrl?: string | null;
  orderStatus?: "pending" | "in_progress" | "completed" | "cancelled";
}

export function RatingPrompt({
  orderId,
  customerName,
  customerPhone,
  storeName,
  googleMapsUrl,
  orderStatus = "completed",
}: RatingPromptProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Only show rating prompt if order is completed
  if (orderStatus !== "completed" || isDismissed) {
    return null;
  }

  const handleOpenRating = async () => {
    try {
      setIsLoading(true);

      const ratingLink = googleMapsUrl || "";
      // Open rating page in new tab
      window.open(ratingLink, "_blank");
    } catch (error) {
      console.error("Error opening rating:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendViaWhatsApp = async () => {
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mb-6"
    >
      <Card className="border-primary/20 from-primary/5 border bg-gradient-to-r to-blue-500/5">
        <CardBody className="gap-4 p-4 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="bg-primary/10 ring-primary/20 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full ring-1">
              <Star className="text-primary h-6 w-6" />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-zinc-900">
                Bagaimana Pengalaman Anda?
              </h3>
              <p className="mt-1 text-sm text-zinc-600">
                Berikan rating untuk membantu kami meningkatkan layanan
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              color="primary"
              size="sm"
              className="font-semibold"
              isLoading={isLoading}
              isDisabled={!googleMapsUrl}
              onPress={handleOpenRating}
              startContent={!isLoading && <Star className="h-4 w-4" />}
            >
              Buka Google Maps
            </Button>

            <Button
              variant="bordered"
              size="sm"
              className="font-semibold"
              isLoading={isLoading}
              isDisabled={!googleMapsUrl}
              onPress={handleSendViaWhatsApp}
              startContent={!isLoading && <MessageCircle className="h-4 w-4" />}
            >
              Kirim via WhatsApp
            </Button>

            <Button
              variant="light"
              size="sm"
              className="font-semibold text-zinc-500"
              onPress={() => setIsDismissed(true)}
            >
              Nanti
            </Button>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );
}
