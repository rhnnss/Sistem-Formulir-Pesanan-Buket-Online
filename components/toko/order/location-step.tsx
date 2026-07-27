import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Textarea } from "@heroui/input";
import { Link } from "@heroui/link";
import {
  FieldErrors,
  Control,
  Controller,
  useFormContext,
} from "react-hook-form";
import { FaCheck, FaLocationCrosshairs, FaLocationDot } from "react-icons/fa6";

import { CustomerFormData } from "@/lib/schemas/schema";
import { extractGoogleMapsUrl } from "@/lib/utils";

interface LocationStepProps {
  errors: FieldErrors<CustomerFormData>;
  control: Control<CustomerFormData>;
  geoLoading: boolean;
  geoError: string | null;
  onGenerateLocation: () => void;
}

export function LocationStep({
  errors,
  control,
  geoLoading,
  geoError,
  onGenerateLocation,
}: LocationStepProps) {
  const { setValue } = useFormContext();
  return (
    <Card className="flex flex-col gap-4 rounded-3xl border-2 border-gray-100 px-3 py-4.5 shadow-none">
      <CardHeader className="flex gap-3 p-0">
        <div className="bg-primary-100 text-primary rounded-xl p-2">
          <FaLocationDot className="text-2xl" />
        </div>
        <div className="flex flex-col">
          <p className="text-grey-600 text-sm! leading-5 font-bold">
            02. Lokasi Pengiriman
          </p>
        </div>
      </CardHeader>
      <CardBody className="flex flex-col gap-4 p-0">
        <Button
          radius="md"
          variant="bordered"
          color="secondary"
          onPress={onGenerateLocation}
          isLoading={geoLoading}
          isDisabled={geoLoading}
          startContent={<FaLocationCrosshairs />}
        >
          {geoLoading
            ? "Mengambil lokasi..."
            : "Gunakan Lokasi Saat Ini (Opsional)"}
        </Button>
        {geoError && <p className="text-danger text-xs">{geoError}</p>}

        <Controller
          name="location_url"
          control={control}
          render={({ field }) => (
            <>
              {field.value && (
                <div className="bg-secondary-50 border-secondary-100 flex items-start gap-3 rounded-xl border px-3 py-4">
                  <FaCheck className="text-secondary-700 text-2xl" />
                  <div className="flex-1">
                    <p className="text-sm">Lokasi berhasil didapatkan</p>
                    <Link
                      href={field.value}
                      isExternal
                      className="text-sm font-bold"
                    >
                      Lihat di Google Maps →
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}
        />

        <Controller
          name="delivery_address"
          control={control}
          render={({ field }) => (
            <Textarea
              {...field}
              label="Alamat Lengkap"
              labelPlacement="outside"
              placeholder="Contoh: Jalan Mawar No. 5, Patokan rumah pagar hitam."
              description="Detail alamat untuk memudahkan kurir (patokan rumah, pagar, dll.). Anda juga bisa menempelkan (paste) link Google Maps di sini."
              variant="bordered"
              minRows={4}
              isInvalid={!!errors.delivery_address}
              errorMessage={errors.delivery_address?.message as string}
              classNames={{
                label: "text-sm font-medium text-gray-700",
              }}
              onChange={(e) => {
                field.onChange(e);
                const mapsUrl = extractGoogleMapsUrl(e.target.value);
                if (mapsUrl) {
                  setValue("location_url", mapsUrl, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }
              }}
            />
          )}
        />
      </CardBody>
    </Card>
  );
}
