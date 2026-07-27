"use client";
import { Modal, ModalBody, ModalContent } from "@heroui/modal";
import { CircularProgress } from "@heroui/progress";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { useParams } from "next/navigation";
import { parseAsInteger, useQueryState } from "nuqs";
import { Suspense, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FaCheck } from "react-icons/fa6";

import { CustomerInfoStep } from "@/components/toko/order/customer-info-step";
import { CustomerOrderDetail } from "@/components/toko/order/customer-order-detail";
import { LocationStep } from "@/components/toko/order/location-step";
import { OrderDetailStep } from "@/components/toko/order/order-detail-step";
import { OrderProgressBar } from "@/components/toko/order/order-progress-bar";
import { PaymentStep } from "@/components/toko/order/payment-step";
import { StepNavigation } from "@/components/toko/order/step-navigation";
import {
  useGetOrderByPublicToken,
  useSubmitCustomerOrder,
} from "@/lib/hooks/use-customers";
import { CustomerFormData, customerSchema } from "@/lib/schemas/schema";
import { useOrderFormStore } from "@/lib/store/order-form-store";
import { formatPhoneForWA, normalizePhoneForInput } from "@/lib/utils";

function CustomerOrderFormContent() {
  const params = useParams();
  const publicToken = params.publicToken as string;

  const {
    data: order,
    isLoading,
    error,
  } = useGetOrderByPublicToken(publicToken);

  const {
    currentStep: storedStep,
    formData: storedFormData,
    setFormData,
    setCurrentStep: setStoredStep,
    resetForm,
  } = useOrderFormStore();

  const [currentStep, setCurrentStep] = useQueryState(
    "step",
    parseAsInteger
      .withDefault(storedStep)
      .withOptions({ shallow: true, history: "replace" }),
  );

  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const totalSteps = 4;

  // Check if order has already been submitted (customer filled the form)
  // We check if recipient_name and recipient_phone are populated in the order itself
  // (not via customers table since that's for reusable contacts per store, not per order)
  const isOrderSubmitted = !!(
    order?.order_deliveries?.recipient_name &&
    order?.order_deliveries?.recipient_phone &&
    order?.status === "in_progress"
  );

  // React Query mutation
  const submitOrderMutation = useSubmitCustomerOrder();
  const isSubmitting = submitOrderMutation.isPending;

  const methods = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    mode: "onChange",
    defaultValues: {
      event_at: new Date().toISOString(),
      payment_method_id: storedFormData?.payment_method_id || "",
      ...(storedFormData as any),
    },
  });

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
    watch,
    trigger,
  } = methods;

  // Hydrate form from store (client-side)
  useEffect(() => {
    if (storedFormData && Object.keys(storedFormData).length > 0) {
      Object.entries(storedFormData).forEach(([key, value]) => {
        if (value) {
          const finalValue =
            key === "recipient_phone"
              ? normalizePhoneForInput(value as string)
              : value;
          setValue(key as any, finalValue);
        }
      });
    }
  }, [publicToken, storedFormData, setValue]);

  // Pre-fill from order data if available (e.g. from seller)
  useEffect(() => {
    if (order) {
      if (order.order_deliveries?.recipient_name) {
        setValue("recipient_name", order.order_deliveries.recipient_name);
      }
      if (order.order_deliveries?.recipient_phone) {
        setValue(
          "recipient_phone",
          normalizePhoneForInput(order.order_deliveries.recipient_phone),
        );
      }
      if (order.order_deliveries?.delivery_address) {
        setValue("delivery_address", order.order_deliveries.delivery_address);
      }
      if (order.order_deliveries?.location_url) {
        setValue("location_url", order.order_deliveries.location_url);
      }
      if (order.bouquet_description) {
        setValue("bouquet_description", order.bouquet_description);
      }
      if (order.special_request) {
        setValue("special_request", order.special_request);
      }
      if (order.event_at) {
        setValue("event_at", order.event_at);
      }
    }
  }, [order, setValue]);

  const handleNextStep = async () => {
    let fieldsToValidate: string[] = [];

    switch (currentStep) {
      case 1:
        fieldsToValidate = [
          "recipient_name",
          "recipient_phone",
          "bouquet_description",
          "special_request",
          "event_at",
        ];
        break;
      case 2:
        fieldsToValidate = ["delivery_address"];
        break;
      case 3:
        if ((watch("greeting_card_enabled") ?? "") !== "") {
          fieldsToValidate = ["greeting_card_message"];
        }
        break;
      case 4:
        fieldsToValidate = ["payment_method_id"];
        break;
    }

    const isStepValid = await trigger(fieldsToValidate as any);
    if (isStepValid) {
      const currentValues = getValues();
      setFormData(currentValues);
      const nextStep = Math.min(currentStep + 1, totalSteps);
      setStoredStep(nextStep);
      setCurrentStep(nextStep);
    }
  };

  const handlePrevStep = () => {
    const prevStep = Math.max(currentStep - 1, 1);
    setStoredStep(prevStep);
    setCurrentStep(prevStep);
  };

  const onGenerateLocation = () => {
    setGeoError(null);
    setGeoLoading(true);
    if (!navigator.geolocation) {
      setGeoError("Perangkat tidak mendukung geolokasi");
      setGeoLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
        setValue("location_url", url, { shouldValidate: true });
        setGeoLoading(false);
      },
      () => {
        setGeoError("Gagal mendapatkan lokasi. Silakan isi alamat manual.");
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const onSubmit = async (data: any) => {
    if (!order?.id || !order?.store_id) {
      return;
    }

    submitOrderMutation.mutate(
      {
        order_id: order.id,
        store_id: order.store_id,
        name: data.recipient_name,
        phone: formatPhoneForWA(data.recipient_phone),
        event_at: data.event_at,
        delivery_address: data.delivery_address,
        location_url: data.location_url,
        greeting_card_enabled: data.greeting_card_enabled,
        greeting_card_message: data.greeting_card_message,
        payment_method_id: data.payment_method_id,
        bouquet_description: data.bouquet_description,
        special_request: data.special_request,
      },
      {
        onSuccess: () => {
          setShowSuccess(true);
          resetForm();
        },
      },
    );
  };

  // Error state
  if (error) {
    return (
      <div className="relative flex w-full flex-col px-3 py-6">
        <div className="flex flex-col gap-4 rounded-3xl border-2 border-red-100 bg-red-50 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-red-100 p-3 text-red-600">
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-red-600">
                Pesanan Tidak Ditemukan
              </h3>
              <p className="mt-1 text-sm text-red-500">{error.message}</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Periksa kembali link pesanan Anda atau hubungi admin toko untuk
            bantuan.
          </p>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="relative flex w-full flex-col items-center justify-center px-3 py-6">
        <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border-2 border-gray-100 bg-white p-6 shadow-sm">
          <CircularProgress
            size="md"
            color="primary"
            isIndeterminate
            aria-label="Loading order data"
            className="w-full"
          />
          <p className="text-sm text-gray-500">Memuat data pesanan...</p>
        </div>
      </div>
    );
  }

  // If order is already submitted, show order detail instead of form
  if (isOrderSubmitted && order) {
    return (
      <CustomerOrderDetail order={order} tokoName={order?.store?.name || ""} />
    );
  }

  return (
    <FormProvider {...methods}>
      <div className="relative flex w-full flex-col px-3 py-6">
        <OrderProgressBar currentStep={currentStep} totalSteps={totalSteps} />

        <form
          id="order-form"
          onSubmit={handleSubmit(onSubmit)}
          aria-label="Formulir Pemesanan"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col"
            >
              {currentStep === 1 && (
                <CustomerInfoStep
                  control={control}
                  errors={errors}
                  ordererName={order?.orderer_name}
                  ordererPhone={order?.orderer_phone}
                  hasRecipientPhone={!!order?.order_deliveries?.recipient_phone}
                />
              )}

              {currentStep === 2 && (
                <LocationStep
                  errors={errors}
                  control={control}
                  geoLoading={geoLoading}
                  geoError={geoError}
                  onGenerateLocation={onGenerateLocation}
                />
              )}

              {currentStep === 3 && <OrderDetailStep order={order!} />}

              {currentStep === 4 && (
                <PaymentStep control={control} watch={watch} order={order!} />
              )}
            </motion.div>
          </AnimatePresence>
        </form>

        <StepNavigation
          currentStep={currentStep}
          totalSteps={totalSteps}
          onPrevStep={handlePrevStep}
          onNextStep={handleNextStep}
          onSubmit={() => handleSubmit(onSubmit)()}
          isSubmitting={isSubmitting}
        />
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        isDismissable={false}
        hideCloseButton
        className="z-50"
        role="alertdialog"
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
        motionProps={{
          variants: {
            enter: {
              scale: 1,
              opacity: 1,
              transition: { duration: 0.3, ease: "easeOut" },
            },
            exit: {
              scale: 0.95,
              opacity: 0,
              transition: { duration: 0.2, ease: "easeIn" },
            },
          },
        }}
      >
        <ModalContent className="m-4 max-w-sm">
          <ModalBody className="py-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="rounded-full bg-green-100 p-4" aria-hidden="true">
                <FaCheck className="text-secondary text-3xl" />
              </div>
              <div>
                <h3 id="modal-title" className="text-grey text-xl font-bold">
                  Pesanan Berhasil Dikirim!
                </h3>
                <p
                  id="modal-description"
                  className="mt-2 text-sm text-gray-400"
                >
                  Terima kasih telah memesan. Kami akan segera memproses pesanan
                  Anda.
                </p>
              </div>
            </div>
          </ModalBody>
        </ModalContent>
      </Modal>
    </FormProvider>
  );
}

export const dynamic = "force-dynamic";

export default function CustomerOrderFormPage() {
  return (
    <Suspense
      fallback={
        <div className="relative flex w-full flex-col items-center justify-center px-3 py-6">
          <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border-2 border-gray-100 bg-white p-6 shadow-sm">
            <CircularProgress
              size="md"
              color="primary"
              isIndeterminate
              aria-label="Memuat data pesanan"
              className="w-full"
            />
            <p className="text-sm text-gray-500">Memuat data pesanan...</p>
          </div>
        </div>
      }
    >
      <CustomerOrderFormContent />
    </Suspense>
  );
}
