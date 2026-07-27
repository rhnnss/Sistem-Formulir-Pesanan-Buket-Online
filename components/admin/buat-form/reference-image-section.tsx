import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Image } from "@heroui/image";
import { Input } from "@heroui/input";
import {
  Control,
  Controller,
  FieldErrors,
  UseFormSetValue,
} from "react-hook-form";
import { HiMiniPhoto } from "react-icons/hi2";

import { OrderFormData } from "@/lib/schemas/order-form";

interface ReferenceImageSectionProps {
  control: Control<OrderFormData>;
  setValue: UseFormSetValue<OrderFormData>;
  errors: FieldErrors<OrderFormData>;
  referenceImage: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onPasteRefImage: (e: React.ClipboardEvent<HTMLDivElement>) => void;
  onDropRefImage: (e: React.DragEvent<HTMLDivElement>) => void;
  onSelectRefImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage?: () => void;
}

export function ReferenceImageSection({
  control,
  setValue,
  errors,
  referenceImage,
  fileInputRef,
  onPasteRefImage,
  onDropRefImage,
  onSelectRefImage,
  onRemoveImage,
}: ReferenceImageSectionProps) {
  return (
    <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
      <CardHeader className="flex gap-3 p-0">
        <div className="bg-primary-100 text-primary rounded-xl p-2">
          <HiMiniPhoto className="text-2xl" />
        </div>
        <div className="flex flex-col">
          <p className="text-sm font-semibold">01. Foto Referensi (Optional)</p>
        </div>
      </CardHeader>
      <CardBody className="p-0">
        <div
          className="flex flex-col gap-4"
          onPaste={onPasteRefImage}
          onDrop={onDropRefImage}
          onDragOver={(e) => e.preventDefault()}
        >
          <div className="flex flex-col gap-2.5 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 transition-colors hover:bg-gray-100 sm:p-5">
            <div className="flex items-center justify-center">
              {referenceImage ? (
                <div className="group relative w-full max-w-[400px]">
                  <Image
                    alt="Referensi"
                    className="h-auto w-full rounded-lg object-cover shadow-sm"
                    height={200}
                    src={referenceImage}
                    width={320}
                  />
                  <Button
                    size="sm"
                    color="danger"
                    variant="flat"
                    className="absolute top-2 right-2 z-20 transition-opacity"
                    onPress={() => {
                      if (onRemoveImage) {
                        onRemoveImage();
                      } else {
                        setValue("referenceImage", "", {
                          shouldValidate: true,
                        });
                      }
                    }}
                  >
                    Hapus
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 text-center">
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-bold text-gray-700">
                      Seret & Lepas / Tempel Gambar
                    </p>
                    <p className="text-sm text-gray-400">
                      Paste langsung dari Whatsapp
                    </p>
                  </div>
                  <Button
                    size="sm"
                    radius="full"
                    variant="flat"
                    className="bg-info-100 text-info"
                    onPress={() => fileInputRef.current?.click()}
                  >
                    Pilih Foto
                  </Button>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              className="hidden"
              type="file"
              accept="image/*"
              onChange={onSelectRefImage}
            />
            <Controller
              name="referenceImage"
              control={control}
              render={({ field }) => (
                <Input
                  size="sm"
                  label="Atau tempel link gambar"
                  placeholder="https://..."
                  type="url"
                  variant="underlined"
                  value={field.value ?? ""}
                  onValueChange={field.onChange}
                  errorMessage={errors.referenceImage?.message}
                />
              )}
            />
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
