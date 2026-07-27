import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input, Textarea } from "@heroui/input";
import { Switch } from "@heroui/switch";
import { useEffect } from "react";
import { Control, Controller, FieldErrors, useWatch } from "react-hook-form";
import { BiSolidNote } from "react-icons/bi";
import { RiMapPin2Fill } from "react-icons/ri";
import { PatternFormat } from "react-number-format";

import { OrderFormData } from "@/lib/schemas/order-form";
import { normalizePhoneForInput } from "@/lib/utils";
import { formatISOToDigits, parseDigitsToISO } from "@/lib/utils/date";

interface OrderDetailsSectionProps {
  control: Control<OrderFormData>;
  errors: FieldErrors<OrderFormData>;
  setValue: (name: any, value: any, options?: any) => void;
  defaultDeliveryDateTime?: string | null;
}

export function OrderDetailsSection({
  control,
  errors,
  setValue,
  defaultDeliveryDateTime,
}: OrderDetailsSectionProps) {
  const isSameAsOrderer =
    useWatch({
      control,
      name: "isSameAsOrderer",
    }) ?? true;

  const ordererName = useWatch({ control, name: "ordererName" });
  const ordererPhone = useWatch({ control, name: "ordererPhone" });
  const deliveryDateTime = useWatch({ control, name: "deliveryDateTime" });

  // Auto-fill recipient fields when "same as orderer" is enabled
  useEffect(() => {
    if (isSameAsOrderer) {
      if (ordererName) {
        setValue("recipientName", ordererName);
      }
      if (ordererPhone) {
        setValue("recipientPhone", ordererPhone);
      }
    }
  }, [isSameAsOrderer, ordererName, ordererPhone, setValue]);

  // Set default delivery date time when provided (for edit mode)
  useEffect(() => {
    if (defaultDeliveryDateTime && !deliveryDateTime) {
      setValue("deliveryDateTime", defaultDeliveryDateTime);
    }
  }, [defaultDeliveryDateTime, deliveryDateTime, setValue]);

  return (
    <>
      {/* Orderer Information Section */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="flex gap-3 p-0">
          <div className="bg-primary-100 text-primary rounded-xl p-2">
            <BiSolidNote className="text-2xl" />
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold">02. Informasi Pemesan</p>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-5 p-0">
          <Controller
            name="ordererName"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                value={field.value ?? ""}
                label="Nama Pemesan"
                labelPlacement="outside"
                placeholder="Contoh: Budi Santoso"
                size="lg"
                variant="bordered"
                classNames={{
                  label: "text-sm font-medium text-gray-700",
                }}
                isInvalid={!!errors.ordererName}
                errorMessage={errors.ordererName?.message}
              />
            )}
          />

          <Controller
            name="ordererPhone"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                value={field.value ?? ""}
                onChange={(e) => {
                  const normalized = normalizePhoneForInput(e.target.value);
                  field.onChange(normalized);
                }}
                label="Nomor WhatsApp Pemesan"
                labelPlacement="outside"
                placeholder="Contoh: 81234567890"
                size="lg"
                type="tel"
                variant="bordered"
                classNames={{
                  label: "text-sm font-medium text-gray-700",
                }}
                isInvalid={!!errors.ordererPhone}
                errorMessage={errors.ordererPhone?.message}
                startContent={
                  <div className="pointer-events-none flex items-center">
                    <span className="text-default-400 text-small">+62</span>
                  </div>
                }
              />
            )}
          />

          <div className="mt-2 flex items-center justify-between rounded-xl bg-gray-50 p-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium">
                Penerima sama dengan pemesan
              </p>
            </div>
            <Controller
              name="isSameAsOrderer"
              control={control}
              render={({ field: { value, onChange } }) => (
                <Switch isSelected={value} onValueChange={onChange} />
              )}
            />
          </div>
        </CardBody>
      </Card>

      {/* Recipient Information Section */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="flex gap-3 p-0">
          <div className="bg-danger-100 text-danger rounded-xl p-2">
            <RiMapPin2Fill className="text-2xl" />
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold">
              03. Tujuan Pengiriman (Opsional)
            </p>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-5 p-0">
          <Controller
            name="recipientName"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                value={field.value ?? ""}
                label="Nama Penerima"
                labelPlacement="outside"
                placeholder="Contoh: Annisa Fatimah"
                size="lg"
                variant="bordered"
                classNames={{
                  label: "text-sm font-medium text-gray-700",
                }}
                isReadOnly={isSameAsOrderer}
                isInvalid={!!errors.recipientName}
                errorMessage={errors.recipientName?.message}
              />
            )}
          />

          <Controller
            name="recipientPhone"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                value={field.value ?? ""}
                onChange={(e) => {
                  const normalized = normalizePhoneForInput(e.target.value);
                  field.onChange(normalized);
                }}
                label="No Whatsapp Penerima"
                labelPlacement="outside"
                placeholder="Contoh: 81234567890"
                size="lg"
                type="tel"
                variant="bordered"
                classNames={{
                  label: "text-sm font-medium text-gray-700",
                }}
                isReadOnly={isSameAsOrderer}
                isInvalid={!!errors.recipientPhone}
                errorMessage={errors.recipientPhone?.message}
                startContent={
                  <div className="pointer-events-none flex items-center">
                    <span className="text-default-400 text-small">+62</span>
                  </div>
                }
              />
            )}
          />

          <Controller
            name="recipientAddress"
            control={control}
            render={({ field }) => (
              <Textarea
                {...field}
                value={field.value ?? ""}
                label="Alamat Penerima"
                labelPlacement="outside"
                placeholder="Contoh: Jl. Mawar No. 123, Kelurahan Melati, Kecamatan Kenangan, Kota Jakarta..."
                size="lg"
                variant="bordered"
                minRows={3}
                classNames={{
                  label: "text-sm font-medium text-gray-700",
                }}
                isInvalid={!!errors.recipientAddress}
                errorMessage={errors.recipientAddress?.message}
              />
            )}
          />

          <Controller
            name="deliveryDateTime"
            control={control}
            render={({ field }) => (
              <PatternFormat
                format="##/##/#### ##:##"
                mask={[
                  "D",
                  "D",
                  "M",
                  "M",
                  "Y",
                  "Y",
                  "Y",
                  "Y",
                  "h",
                  "h",
                  "m",
                  "m",
                ]}
                customInput={Input}
                label="Tanggal dan Waktu Pengiriman"
                labelPlacement="outside"
                placeholder="DD/MM/YYYY HH:mm"
                size="lg"
                variant="bordered"
                classNames={{
                  label: "text-sm font-medium text-gray-700",
                }}
                isInvalid={!!errors.deliveryDateTime}
                errorMessage={errors.deliveryDateTime?.message}
                value={formatISOToDigits(field.value)}
                onValueChange={(values) => {
                  // value is the unmasked value (digits only)
                  const isoValue = parseDigitsToISO(values.value);
                  field.onChange(isoValue);
                }}
              />
            )}
          />

          <div className="flex items-start gap-2 rounded-xl bg-blue-50 p-3">
            <span className="text-lg text-blue-500">ℹ️</span>
            <p className="text-xs text-blue-700">
              Kosongkan bagian ini jika kamu ingin Customer mengisi alamatnya
              sendiri via link.
            </p>
          </div>
        </CardBody>
      </Card>

      {/* Order Details Section */}
      <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
        <CardHeader className="flex gap-3 p-0">
          <div className="bg-primary-100 text-primary rounded-xl p-2">
            <BiSolidNote className="text-2xl" />
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold">04. Detail Pesanan</p>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-5 p-0">
          <Controller
            name="bouquetContent"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col gap-2">
                <Textarea
                  {...field}
                  label="Isi Bouquet"
                  labelPlacement="outside"
                  placeholder="Contoh: 5 mawar merah, 2 silverqueen, 1 boneka kecil..."
                  description="Gunakan koma ( , ) sebagai pemisah isi buket"
                  variant="bordered"
                  minRows={4}
                  isInvalid={!!errors.bouquetContent}
                  errorMessage={errors.bouquetContent?.message}
                  classNames={{
                    label: "text-sm font-medium text-gray-700",
                  }}
                />
                <div className="flex flex-wrap gap-2">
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
                      className="h-7 text-xs"
                      onPress={() =>
                        setValue("bouquetContent", item, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                    >
                      {item}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          />

          <Controller
            name="specialRequest"
            control={control}
            render={({ field }) => (
              <Textarea
                {...field}
                label="Permintaan Khusus"
                labelPlacement="outside"
                placeholder="Contoh: Tolong buatkan lebih besar dari ukuran normal..."
                variant="bordered"
                minRows={3}
                isInvalid={!!errors.specialRequest}
                errorMessage={errors.specialRequest?.message}
                classNames={{
                  label: "text-sm font-medium text-gray-700",
                }}
              />
            )}
          />
        </CardBody>
      </Card>
    </>
  );
}
