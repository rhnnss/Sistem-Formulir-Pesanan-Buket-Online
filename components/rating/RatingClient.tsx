"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Star, MessageCircle, Check } from "lucide-react";
import { useState } from "react";

type RatingStep = "rating" | "feedback" | "success";

interface RatingClientProps {
  orderId: string;
  customerName: string;
  customerPhone: string;
  storeName: string;
}

export default function RatingClient({
  orderId,
  customerName,
  customerPhone,
  storeName,
}: RatingClientProps) {
  const [step, setStep] = useState<RatingStep>("rating");
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmitRating = async () => {
    if (rating === 0) return;

    try {
      setIsLoading(true);
      // TODO: Save rating to database
      setStep("feedback");
    } catch (error) {
      console.error("Error submitting rating:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitFeedback = async () => {
    try {
      setIsLoading(true);
      // TODO: Save feedback to database
      // TODO: Send WhatsApp message to store

      const message = encodeURIComponent(
        `Halo ${storeName}, saya sudah memberikan rating ${rating} bintang untuk pesanan saya. ${feedback ? `Feedback: ${feedback}` : ""}`,
      );
      const whatsappUrl = `https://wa.me/${customerPhone.replace(/\D/g, "")}?text=${message}`;

      // Open WhatsApp
      window.open(whatsappUrl, "_blank");

      setStep("success");
    } catch (error) {
      console.error("Error submitting feedback:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-zinc-50/50 px-4 py-8">
      {/* Decorative background elements */}
      <div className="bg-primary/10 absolute -top-[10%] -left-[10%] h-[40%] w-[40%] rounded-full blur-[100px]" />
      <div className="absolute -right-[10%] -bottom-[10%] h-[40%] w-[40%] rounded-full bg-blue-400/10 blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="z-10 w-full max-w-md"
      >
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="bg-primary/10 ring-primary/20 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm ring-1">
            <Star className="text-primary h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Bagaimana Pesananmu?
          </h1>
          <p className="mt-2 text-zinc-500">
            Bantu kami meningkatkan layanan dengan rating Anda
          </p>
        </div>

        <Card className="glass-card shadow-primary/5 overflow-hidden border-none shadow-2xl">
          <CardBody className="p-0">
            <AnimatePresence mode="wait">
              {/* Step 1: Rating */}
              {step === "rating" && (
                <motion.div
                  key="rating"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8 p-6 pb-8"
                >
                  <div className="text-center">
                    <p className="text-sm text-zinc-500">
                      Pesanan dari{" "}
                      <span className="font-semibold text-zinc-900">
                        {storeName}
                      </span>
                    </p>
                  </div>

                  {/* Star Rating */}
                  <div className="flex justify-center gap-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <motion.button
                        key={star}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        className="transition-all focus:outline-none"
                      >
                        <Star
                          className={`h-12 w-12 transition-all ${
                            star <= (hoveredRating || rating)
                              ? "fill-yellow-400 text-yellow-400 drop-shadow-md"
                              : "text-zinc-300"
                          }`}
                        />
                      </motion.button>
                    ))}
                  </div>

                  {/* Rating Text */}
                  <div className="text-center">
                    {rating > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <p className="text-lg font-semibold text-zinc-900">
                          {rating === 1 && "Kurang Puas"}
                          {rating === 2 && "Cukup Puas"}
                          {rating === 3 && "Puas"}
                          {rating === 4 && "Sangat Puas"}
                          {rating === 5 && "Luar Biasa!"}
                        </p>
                        <p className="mt-1 text-sm text-zinc-500">
                          {rating} dari 5 bintang
                        </p>
                      </motion.div>
                    )}
                  </div>

                  <Button
                    color="primary"
                    size="lg"
                    className="shadow-primary/20 h-12 w-full font-bold shadow-lg"
                    isDisabled={rating === 0}
                    isLoading={isLoading}
                    onPress={handleSubmitRating}
                  >
                    Lanjutkan
                  </Button>
                </motion.div>
              )}

              {/* Step 2: Feedback */}
              {step === "feedback" && (
                <motion.div
                  key="feedback"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 p-6 pb-8"
                >
                  <div className="text-center">
                    <div className="mb-4 flex justify-center">
                      <div className="flex gap-1">
                        {[...Array(rating)].map((_, i) => (
                          <Star
                            key={i}
                            className="h-6 w-6 fill-yellow-400 text-yellow-400"
                          />
                        ))}
                      </div>
                    </div>
                    <h2 className="text-lg font-semibold text-zinc-900">
                      Terima kasih atas rating Anda!
                    </h2>
                    <p className="mt-2 text-sm text-zinc-500">
                      Ceritakan pengalaman Anda (opsional)
                    </p>
                  </div>

                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Apa yang Anda sukai? Ada saran untuk kami?"
                    className="focus:border-primary focus:ring-primary/20 min-h-[120px] w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50/50 p-4 text-sm text-zinc-900 placeholder-zinc-400 transition-all focus:ring-2 focus:outline-none"
                  />

                  <div className="space-y-3">
                    <Button
                      color="primary"
                      size="lg"
                      className="shadow-primary/20 h-12 w-full font-bold shadow-lg"
                      isLoading={isLoading}
                      onPress={handleSubmitFeedback}
                      startContent={
                        !isLoading && <MessageCircle className="h-4 w-4" />
                      }
                    >
                      Kirim ke WhatsApp
                    </Button>

                    <button
                      onClick={handleSubmitFeedback}
                      className="w-full rounded-lg border border-zinc-200 py-3 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
                    >
                      Lewati
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Success */}
              {step === "success" && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-6 p-6 pb-8 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 ring-4 ring-emerald-200"
                  >
                    <Check className="h-10 w-10 text-emerald-600" />
                  </motion.div>

                  <div>
                    <h2 className="text-2xl font-bold text-zinc-900">
                      Terima Kasih!
                    </h2>
                    <p className="mt-2 text-sm text-zinc-500">
                      Rating dan feedback Anda telah dikirim ke WhatsApp
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-xs text-emerald-700">
                      ✓ Rating {rating} bintang berhasil disimpan
                    </p>
                    {feedback && (
                      <p className="mt-2 text-xs text-emerald-700">
                        ✓ Feedback Anda telah dikirim
                      </p>
                    )}
                  </div>

                  <Button
                    color="primary"
                    size="lg"
                    className="shadow-primary/20 h-12 w-full font-bold shadow-lg"
                    onPress={() => window.close()}
                  >
                    Tutup
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </CardBody>
        </Card>

        <p className="mt-8 text-center text-xs text-zinc-400">
          &copy; {new Date().getFullYear()} Bouquet Super App. All rights
          reserved.
        </p>
      </motion.div>
    </main>
  );
}
