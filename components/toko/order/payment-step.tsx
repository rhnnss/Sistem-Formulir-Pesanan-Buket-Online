import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { CircularProgress } from "@heroui/progress";
import { RadioGroup, Radio } from "@heroui/radio";
import { Control, Controller, UseFormWatch } from "react-hook-form";
import { AiFillCalculator } from "react-icons/ai";
import { FaRupiahSign } from "react-icons/fa6";
import { MdOutlineQrCodeScanner } from "react-icons/md";

import { useGetPaymentMethods } from "@/lib/hooks/use-payment-method";
import { CustomerFormData } from "@/lib/schemas/schema";
import { formatCurrency } from "@/lib/utils";
import { OrderWithRelations, PaymentMethod } from "@/types";

interface PaymentStepProps {
  control: Control<CustomerFormData>;
  watch: UseFormWatch<CustomerFormData>;
  order: OrderWithRelations;
}

export function PaymentStep({ control, watch, order }: PaymentStepProps) {
  const {
    data: paymentMethods,
    isLoading,
    error,
    isFetching,
  } = useGetPaymentMethods(order?.store_id ?? null);

  const selectedPaymentId = watch("payment_method_id");
  const selectedPaymentMethod = paymentMethods?.find(
    (method: PaymentMethod) => method.id === selectedPaymentId,
  );

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getPaymentMethodColor = (type: string) => {
    switch (type) {
      case "BANK":
        return { bg: "bg-[#2f6af6]/20", text: "text-[#2f6af6]", label: "BANK" };
      case "EWALLET":
        return {
          bg: "bg-[#ffb400]/20",
          text: "text-[#ffb400]",
          label: "E-WALLET",
        };
      case "QRIS":
        return { bg: "bg-[#0ea5e9]/20", text: "text-[#0ea5e9]", label: "QRIS" };
      default:
        return {
          bg: "bg-gray-200/20",
          text: "text-gray-600",
          label: "PEMBAYARAN",
        };
    }
  };

  // Loading placeholder
  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4 rounded-3xl border-2 border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="flex gap-3 p-0">
            <div className="bg-primary-100 text-primary rounded-xl p-2">
              <FaRupiahSign className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <p className="text-grey-600 text-sm! leading-5 font-bold">
                04. Metode Pembayaran
              </p>
            </div>
          </CardHeader>
          <CardBody className="flex flex-col items-center gap-4 p-0">
            <CircularProgress
              size="md"
              color="primary"
              isIndeterminate
              aria-label="Loading payment methods"
            />
            <p className="text-center text-sm text-gray-500">
              Memuat metode pembayaran...
            </p>
          </CardBody>
        </Card>

        {/* Payment Details Card Skeleton */}
        {order.selling_price !== undefined && (
          <Card className="flex flex-col gap-4 rounded-3xl border-2 border-gray-100 px-3 py-4.5 shadow-none">
            <CardHeader className="flex gap-3 p-0">
              <div className="flex w-full items-center justify-between rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
                <div className="flex items-center gap-3">
                  <AiFillCalculator className="text-2xl text-gray-600" />
                  <span className="text-sm text-gray-700">Total</span>
                </div>
                <span className="text-sm font-bold text-gray-700">
                  {formatCurrency(order.selling_price)}
                </span>
              </div>
            </CardHeader>
            <CardBody className="flex flex-col gap-4 p-0">
              <div className="flex items-center justify-center py-4">
                <p className="text-sm text-gray-400">
                  Pilih metode pembayaran di atas
                </p>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4 rounded-3xl border-2 border-red-100 bg-red-50 px-3 py-4.5 shadow-none">
          <CardBody className="flex flex-col items-center gap-3 p-4">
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
            <div className="text-center">
              <h3 className="text-sm font-bold text-red-600">
                Gagal Memuat Metode Pembayaran
              </h3>
              <p className="mt-1 text-xs text-red-500">
                Silakan refresh halaman atau coba lagi nanti
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4 rounded-3xl border-2 border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="flex gap-3 p-0">
          <div className="bg-primary-100 text-primary rounded-xl p-2">
            <FaRupiahSign className="text-2xl" />
          </div>
          <div className="flex flex-col">
            <p className="text-grey-600 text-sm! leading-5 font-bold">
              04. Metode Pembayaran
            </p>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-4 p-0">
          <Controller
            name="payment_method_id"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col gap-2">
                <RadioGroup
                  value={field.value || ""}
                  onValueChange={field.onChange}
                  className="gap-2"
                >
                  {paymentMethods?.map((method: PaymentMethod) => (
                    <Radio key={method.id} value={method.id}>
                      {method.name}
                    </Radio>
                  ))}
                </RadioGroup>
                {fieldState.error && (
                  <p className="text-danger text-sm">
                    {fieldState.error.message}
                  </p>
                )}
              </div>
            )}
          />
        </CardBody>
      </Card>

      {/* Payment Details Card */}
      {order.selling_price !== undefined && (
        <Card className="flex flex-col gap-4 rounded-3xl border-2 border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="flex gap-3 p-0">
            <div className="flex w-full items-center justify-between rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
              <div className="flex items-center gap-3">
                <AiFillCalculator className="text-2xl text-gray-600" />
                <span className="text-sm text-gray-700">Total</span>
              </div>
              <span className="text-sm font-bold text-gray-700">
                {formatCurrency(order.selling_price)}
              </span>
            </div>
          </CardHeader>
          <CardBody className="flex flex-col gap-4 p-0">
            {/* Payment method details shown as compact cards */}
            {!selectedPaymentMethod && (
              <div className="flex items-center justify-center py-4">
                <p className="text-default-500 text-sm">
                  Silakan pilih metode pembayaran di atas
                </p>
              </div>
            )}
            {selectedPaymentMethod && (
              <div className="flex flex-col gap-3">
                {selectedPaymentMethod.type === "QRIS" && (
                  <div className="bg-default-50 border-default-200 flex flex-col gap-4 rounded-xl border p-4">
                    <div className="flex items-center gap-3">
                      <MdOutlineQrCodeScanner className="text-2xl" />
                      <div>
                        <p className="text-sm font-medium">
                          {selectedPaymentMethod.name}
                        </p>
                        <p className="text-default-500 text-xs">
                          {selectedPaymentMethod.instructions ||
                            "Scan QR code di bawah untuk melakukan pembayaran"}
                        </p>
                      </div>
                    </div>

                    {/* QRIS Image Preview */}
                    {selectedPaymentMethod.image_path && (
                      <div className="flex flex-col items-center gap-3">
                        <div className="border-default-200 relative w-full max-w-[280px] overflow-hidden rounded-lg border-2">
                          <img
                            src={selectedPaymentMethod.image_path}
                            alt="QRIS Code"
                            className="h-auto w-full"
                          />
                        </div>
                        <Button
                          size="md"
                          variant="bordered"
                          color="secondary"
                          className="w-full max-w-[280px]"
                          onPress={() => {
                            const link = document.createElement("a");
                            link.href = selectedPaymentMethod.image_path!;
                            link.download = `${selectedPaymentMethod.name}-Payment`;
                            link.click();
                          }}
                          startContent={
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          }
                        >
                          Download QR Code
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {(selectedPaymentMethod.type === "BANK" ||
                  selectedPaymentMethod.type === "EWALLET") && (
                  <div className="bg-default-50 border-default-200 flex items-center justify-between rounded-xl border p-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`rounded-lg ${getPaymentMethodColor(selectedPaymentMethod.type).bg} p-2`}
                      >
                        <span
                          className={`text-xs font-bold ${getPaymentMethodColor(selectedPaymentMethod.type).text}`}
                        >
                          {selectedPaymentMethod.name}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {selectedPaymentMethod.account_identifier}
                        </p>
                        <p className="text-default-500 text-xs">
                          a.n. {selectedPaymentMethod.account_holder}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="flat"
                      color="primary"
                      onPress={() =>
                        handleCopy(selectedPaymentMethod.account_identifier)
                      }
                    >
                      Salin
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
