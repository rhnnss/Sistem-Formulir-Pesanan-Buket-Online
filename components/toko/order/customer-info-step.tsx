import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Control, Controller, FieldErrors } from "react-hook-form";
import { RiUserFill } from "react-icons/ri";
import { PatternFormat } from "react-number-format";

import { CustomerFormData } from "@/lib/schemas/schema";
import { formatPhoneDisplay, normalizePhoneForInput } from "@/lib/utils";
import { formatISOToDigits, parseDigitsToISO } from "@/lib/utils/date";

interface CustomerInfoStepProps {
  control: Control<CustomerFormData>;
  errors: FieldErrors<CustomerFormData>;
  ordererName?: string | null;
  ordererPhone?: string | null;
  hasRecipientPhone?: boolean;
}

export function CustomerInfoStep({
  control,
  errors,
  ordererName,
  ordererPhone,
  hasRecipientPhone,
}: Readonly<CustomerInfoStepProps>) {
  return (
    <Card className="gap-4 rounded-3xl border-2 border-gray-100 px-3 py-4.5 shadow-none">
      <CardHeader className="flex gap-3 p-0">
        <div className="bg-primary-100 text-primary rounded-xl p-2">
          <RiUserFill className="text-2xl" />
        </div>
        <div className="flex flex-col">
          <p className="text-grey-600 text-sm! leading-5 font-bold">
            01. Informasi Pemesan & Penerima
          </p>
        </div>
      </CardHeader>

      <CardBody className="flex flex-col gap-4 p-0">
        {/* Pemesan (Orderer) - Read-only */}
        {(ordererName || ordererPhone) && (
          <div className="bg-grey-50 rounded-xl p-3">
            <p className="text-grey-600 mb-2 text-xs font-semibold">Pemesan</p>
            <div className="mb-2">
              <p className="text-grey-500 text-xs">Nama</p>
              <p className="text-grey-900 text-sm font-medium">
                {ordererName || "-"}
              </p>
            </div>
            <div>
              <p className="text-grey-500 text-xs">Nomor WhatsApp</p>
              <p className="text-grey-900 text-sm font-medium">
                {formatPhoneDisplay(ordererPhone || "") || "-"}
              </p>
            </div>
          </div>
        )}

        <Controller
          name="recipient_name"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              value={field.value ?? ""}
              label="Nama Penerima"
              labelPlacement="outside"
              placeholder="Contoh: Nisa"
              size="lg"
              variant="bordered"
              classNames={{
                label: "text-sm! font-normal! text-gray-700",
              }}
              isInvalid={!!errors.recipient_name}
              errorMessage={errors.recipient_name?.message as string}
            />
          )}
        />

        <Controller
          name="recipient_phone"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              value={field.value ?? ""}
              onChange={(e) => {
                const normalized = normalizePhoneForInput(e.target.value);
                field.onChange(normalized);
              }}
              label="Nomor WhatsApp Penerima"
              labelPlacement="outside"
              placeholder="Contoh: 81234567890"
              size="lg"
              type="tel"
              variant="bordered"
              classNames={{ label: "text-sm! font-normal! text-gray-700" }}
              isInvalid={!!errors.recipient_phone}
              errorMessage={errors.recipient_phone?.message as string}
              description={
                hasRecipientPhone
                  ? "Nomor ini telah diisi oleh tim kami"
                  : "Nomor yang bisa dihubungi saat pengantaran"
              }
              startContent={
                <div className="pointer-events-none flex items-center">
                  <span className="text-default-400 text-small">+62</span>
                </div>
              }
            />
          )}
        />

        <Controller
          name="event_at"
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
              label="Tanggal & Waktu Pengantaran (Opsional)"
              labelPlacement="outside"
              placeholder="DD/MM/YYYY HH:mm"
              size="lg"
              variant="bordered"
              classNames={{ label: "text-sm! font-normal! text-gray-700" }}
              isInvalid={!!errors.event_at}
              errorMessage={errors.event_at?.message as string}
              value={formatISOToDigits(field.value)}
              onValueChange={(values) => {
                const isoValue = parseDigitsToISO(values.value);
                field.onChange(isoValue);
              }}
            />
          )}
        />
      </CardBody>
    </Card>
  );
}
