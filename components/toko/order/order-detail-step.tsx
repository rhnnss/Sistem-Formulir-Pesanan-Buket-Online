"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { useDisclosure } from "@heroui/modal";
import { Switch } from "@heroui/switch";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { AiFillCalculator } from "react-icons/ai";
import { BsPostcardHeartFill } from "react-icons/bs";
import { HiCheckBadge } from "react-icons/hi2";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

import "yet-another-react-lightbox/styles.css";

import { useGetSignedUrl } from "@/lib/hooks/use-media";
import { formatCurrency } from "@/lib/utils";
import { OrderWithRelations } from "@/types";

import { TemplateModal } from "./template-modal";

interface OrderDetailStepProps {
  order: OrderWithRelations;
}

export function OrderDetailStep({ order }: Readonly<OrderDetailStepProps>) {
  const modalGreetingTemplate = useDisclosure();

  const {
    setValue,
    formState: { errors },
    control,
    watch,
  } = useFormContext();

  const [expandBouquet, setExpandBouquet] = useState(false);
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    currentIndex: 0,
  });

  const { data: signedUrlData, error } = useGetSignedUrl({
    file_path: order?.order_media?.find((media) => media.type === "REFERENCE")
      ?.file_path as string,
  });

  // Get all images with signed URLs
  const allImages =
    order?.order_media
      ?.filter((media) => media.signed_url)
      .map((media) => ({
        src: media.signed_url!,
        imageType: media.type,
      })) || [];

  const handleImageClick = () => {
    if (allImages.length === 0) return;

    // Find the index of the reference image (thumbnail)
    const startIndex = allImages.findIndex(
      (img) => img.imageType === "REFERENCE",
    );

    setLightboxState({
      isOpen: true,
      currentIndex: startIndex >= 0 ? startIndex : 0,
    });
  };

  return (
    <div className="relative flex flex-col gap-4">
      <Card className="flex flex-col gap-4 rounded-3xl border-2 border-gray-100 shadow-none">
        {signedUrlData?.signedUrl && (
          <CardHeader className="relative flex p-0">
            <button
              className="relative h-44 w-full cursor-zoom-in transition-transform hover:scale-[1.02]"
              onClick={handleImageClick}
              type="button"
            >
              <img
                alt="Referensi Bouquet"
                src={signedUrlData?.signedUrl}
                className="h-44 w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-linear-to-b from-transparent via-white/10 to-white/80" />
            </button>
          </CardHeader>
        )}

        <CardBody className="flex flex-col gap-4 px-3 pb-4">
          <div className="flex items-center gap-3 p-0">
            <div className="bg-primary-100 text-primary rounded-xl p-2">
              <HiCheckBadge className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <p className="text-grey-600 text-sm! leading-5 font-bold">
                03. Ringkasan Pesanan
              </p>
            </div>
          </div>

          {order.selling_price !== undefined && (
            <div className="flex items-center justify-between rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
              <div className="flex items-center gap-3">
                <AiFillCalculator className="text-2xl text-gray-600" />
                <span className="text-sm text-gray-700">Total</span>
              </div>
              <span className="text-sm font-bold text-gray-700">
                {formatCurrency(order.selling_price || 0)}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
              <span className="text-sm text-gray-400">Isi Bouquet</span>
              <Controller
                name="bouquet_description"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <textarea
                      {...field}
                      rows={3}
                      placeholder="Contoh: 10 tangkai mawar merah, bungkus warna putih"
                      disabled={!!order.bouquet_description}
                      className={`w-full border-none bg-transparent p-0 text-base outline-none focus:ring-0 ${
                        order.bouquet_description
                          ? "text-gray-500 italic"
                          : "text-gray-700"
                      }`}
                    />
                    {!order.bouquet_description && (
                      <div className="mt-1 flex flex-wrap gap-2">
                        {[
                          "Artificial flowers",
                          "Artificial flowers + coklat",
                          "Fresh Flowers",
                          "Fresh Flowers + coklat",
                          "Money bouquet",
                          "Buket snack",
                        ].map((item) => (
                          <Button
                            key={item}
                            size="sm"
                            variant="flat"
                            color="secondary"
                            className="h-7 border-none text-xs"
                            onPress={() =>
                              setValue("bouquet_description", item, {
                                shouldValidate: true,
                                shouldDirty: true,
                              })
                            }
                          >
                            + {item}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              />
              {errors.bouquet_description?.message && (
                <p className="text-danger text-xs">
                  {errors.bouquet_description.message as string}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
              <span className="text-sm text-gray-400">Permintaan Khusus</span>
              <Controller
                name="special_request"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    value={field.value ?? ""}
                    rows={2}
                    placeholder="Contoh: Tambah foto, wrap warna biru, dll"
                    disabled={!!order.special_request}
                    className={`w-full border-none bg-transparent p-0 text-base outline-none focus:ring-0 ${
                      order.special_request
                        ? "text-gray-500 italic"
                        : "text-gray-700"
                    }`}
                  />
                )}
              />
              {errors.special_request?.message && (
                <p className="text-danger text-xs">
                  {errors.special_request.message as string}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
              <span className="text-sm text-gray-400">Jadwal Pengantaran</span>
              <p className="text-base text-gray-700">
                {watch("event_at")
                  ? (() => {
                      const date = new Date(watch("event_at"));
                      const formattedDate = date.toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      });
                      const formattedTime = date.toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      });
                      return `${formattedDate} • ${formattedTime} WIB`;
                    })()
                  : "-"}
              </p>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card className="flex flex-col gap-4 rounded-3xl border-2 border-gray-100 bg-white px-3 py-4.5 shadow-none">
        <CardHeader className="flex gap-3 p-0">
          <div className="bg-primary-100 text-primary rounded-xl p-2">
            <BsPostcardHeartFill className="text-2xl" />
          </div>
          <div className="flex flex-1 flex-col">
            <p className="text-grey-600 text-sm! leading-5 font-bold">
              Kartu Ucapan
            </p>
          </div>

          <Controller
            name="greeting_card_enabled"
            control={control}
            render={({ field }) => (
              <Switch
                isSelected={(field.value ?? "") !== ""}
                onValueChange={(checked) =>
                  setValue("greeting_card_enabled", checked ? "on" : "", {
                    shouldValidate: true,
                  })
                }
                aria-label="Toggle kartu ucapan"
              />
            )}
          />
        </CardHeader>
        {(watch("greeting_card_enabled") ?? "") && (
          <CardBody className="flex flex-col gap-4 p-0">
            <Button
              size="md"
              variant="bordered"
              color="secondary"
              onPress={() => modalGreetingTemplate.onOpen()}
            >
              Pilih Template Kartu Ucapan
            </Button>
            <Controller
              name="greeting_card_message"
              control={control}
              render={({ field }) => (
                <textarea
                  {...field}
                  value={field.value ?? ""}
                  id="kartu-message"
                  rows={20}
                  placeholder="Tulis pesan untuk kartu ucapan"
                  className="border-default-200 w-full rounded-xl border bg-white p-3 text-sm outline-none"
                />
              )}
            />
            {errors.greeting_card_message?.message && (
              <p className="text-danger text-xs">
                {errors.greeting_card_message.message as string}
              </p>
            )}
          </CardBody>
        )}
      </Card>

      <TemplateModal
        isOpen={modalGreetingTemplate.isOpen}
        onOpenChange={modalGreetingTemplate.onOpenChange}
        onSelectTemplate={(message) => {
          setValue("greeting_card_message", message, {
            shouldValidate: true,
            shouldDirty: true,
            shouldTouch: true,
          });
          modalGreetingTemplate.onClose();
        }}
      />

      {allImages.length > 0 && (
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
