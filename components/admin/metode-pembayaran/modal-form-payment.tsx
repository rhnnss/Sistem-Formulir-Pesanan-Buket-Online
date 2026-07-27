"use client";

import { Button } from "@heroui/button";
import { Input, Textarea } from "@heroui/input";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/modal";
import { Switch } from "@heroui/switch";
import { Tab, Tabs } from "@heroui/tabs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { HiX } from "react-icons/hi";
import { MdCloudUpload, MdImage, MdDelete } from "react-icons/md";

import {
  useCreatePaymentMethod,
  useUpdatePaymentMethod,
  useGetPaymentMethodSignedUrl,
} from "@/lib/hooks/use-payment-method";
import {
  PaymentMethodFormData,
  paymentMethodFormSchema,
} from "@/lib/schemas/payment-method";
import { createClient } from "@/lib/supabase/client";
import { PaymentMethod } from "@/types/payment-method";

interface ModalFormPaymentProps {
  isOpen: boolean;
  onOpenChange: () => void;
  onSuccess: () => void;
  method?: PaymentMethod | null;
  mode: "create" | "update";
  storeId: string | null;
}

const ModalFormPayment = ({
  isOpen,
  onOpenChange,
  onSuccess,
  method,
  mode,
  storeId,
}: ModalFormPaymentProps) => {
  const supabase = createClient();
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<PaymentMethodFormData>({
    resolver: zodResolver(paymentMethodFormSchema as any),
    defaultValues: {
      name: "",
      type: "BANK",
      account_identifier: "",
      account_holder: "",
      instructions: "",
      image_path: "",
      is_active: true,
    },
    mode: "onChange",
  });

  const selectedType = watch("type");
  const qrisImageUrl = watch("image_path");
  const [isDragging, setIsDragging] = useState(false);
  const [isPasteAreaFocused, setIsPasteAreaFocused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pasteAreaRef = useRef<HTMLDivElement>(null);
  const [imageFile, setImageFile] = useState<File | Blob | null>(null);

  // Mutations
  const createMutation = useCreatePaymentMethod();
  const updateMutation = useUpdatePaymentMethod();
  const { mutateAsync: getSignedUrl } = useGetPaymentMethodSignedUrl();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (isOpen) {
      if (mode === "update" && method) {
        const loadMethodData = async () => {
          let imageUrl = method?.image_path ?? "";

          // Generate signed URL if image_path is a file path (not a URL)
          if (
            imageUrl &&
            !imageUrl.startsWith("http") &&
            !imageUrl.startsWith("blob")
          ) {
            try {
              imageUrl = await getSignedUrl({ imagePath: imageUrl });
            } catch (error) {
              console.error("Failed to get signed URL:", error);
            }
          }

          reset({
            name: method?.name ?? "",
            type: method?.type ?? undefined,
            account_identifier: method?.account_identifier ?? "",
            account_holder: method?.account_holder ?? "",
            instructions: method?.instructions ?? "",
            image_path: imageUrl,
            is_active: method?.is_active ?? true,
          });
        };

        loadMethodData();
      } else {
        reset({
          name: "",
          type: "BANK",
          account_identifier: "",
          account_holder: "",
          instructions: "",
          image_path: "",
          is_active: false,
        });
      }
    }
  }, [isOpen, mode, method, reset, getSignedUrl]);

  const handleClose = useCallback(() => {
    if (!isSubmitting) {
      reset();
      setImageFile(null);
      onOpenChange();
    }
  }, [isSubmitting, reset, onOpenChange]);

  const handleFileChange = useCallback(
    (file: File) => {
      const previewUrl = URL.createObjectURL(file);
      setValue("image_path", previewUrl, { shouldDirty: true });
      setImageFile(file);
    },
    [setValue],
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];

      if (file) {
        if (!file.type.startsWith("image/")) {
          alert("File harus berupa gambar");
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          alert("Ukuran file maksimal 5MB");
          return;
        }
        handleFileChange(file);
      }
    },
    [handleFileChange],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files?.[0];

      if (file) {
        if (!file.type.startsWith("image/")) {
          alert("File harus berupa gambar");
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          alert("Ukuran file maksimal 5MB");
          return;
        }
        handleFileChange(file);
      }
    },
    [handleFileChange],
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleRemoveImage = useCallback(() => {
    setValue("image_path", "", { shouldDirty: true });
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [setValue]);

  const handlePaste = useCallback(
    (e: ClipboardEvent) => {
      e.preventDefault();
      const items = e.clipboardData?.items;

      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();

          if (file) {
            if (file.size > 5 * 1024 * 1024) {
              alert("Ukuran file maksimal 5MB");
              return;
            }
            handleFileChange(file);
          }
          break;
        }
      }
    },
    [handleFileChange],
  );

  useEffect(() => {
    const pasteArea = pasteAreaRef.current;

    if (pasteArea && isPasteAreaFocused) {
      const handlePasteEvent = (e: Event) =>
        handlePaste(e as unknown as ClipboardEvent);

      pasteArea.addEventListener("paste", handlePasteEvent);

      return () => {
        pasteArea.removeEventListener("paste", handlePasteEvent);
      };
    }
  }, [isPasteAreaFocused, handlePaste]);

  const onSubmit = useCallback(
    async (data: PaymentMethodFormData) => {
      if (!storeId) {
        alert("Store ID tidak ditemukan");
        return;
      }

      // Determine if image was changed (new file uploaded)
      const isNewImageUploaded = !!imageFile;

      if (mode === "create") {
        createMutation.mutate(
          {
            input: {
              store_id: storeId,
              type: data.type,
              name: data.name,
              account_identifier: data.account_identifier,
              account_holder: data.account_holder,
              instructions: data.instructions || null,
              is_active: data.is_active,
            },
            imageFile: isNewImageUploaded ? imageFile : undefined,
          },
          {
            onSuccess: () => {
              onSuccess();
              handleClose();
            },
          },
        );
      } else if (method?.id) {
        // For update: check if image path is a signed URL (user didn't change image)
        let imagePathToUse = data.image_path || null;
        const hasOriginalImagePath = !!method?.image_path;
        const isUsingSignedUrl =
          imagePathToUse &&
          imagePathToUse.startsWith("http") &&
          !imagePathToUse.startsWith("blob");

        // If using signed URL and no new file, pass null for imageFile
        // and let the mutation know not to update the image
        if (isUsingSignedUrl && !isNewImageUploaded) {
          imagePathToUse = method.image_path || null;
        }

        updateMutation.mutate(
          {
            input: {
              id: method.id,
              type: data.type,
              name: data.name,
              account_identifier: data.account_identifier,
              account_holder: data.account_holder,
              instructions: data.instructions || null,
              image_path: imagePathToUse,
              is_active: data.is_active,
            },
            imageFile: isNewImageUploaded ? imageFile : undefined,
            oldImagePath:
              isNewImageUploaded && hasOriginalImagePath
                ? method.image_path
                : undefined,
          },
          {
            onSuccess: () => {
              onSuccess();
              handleClose();
            },
          },
        );
      }
    },
    [
      mode,
      method,
      storeId,
      imageFile,
      createMutation,
      updateMutation,
      onSuccess,
      handleClose,
    ],
  );

  const modalTitle =
    mode === "create" ? "Tambah Metode Pembayaran" : "Ubah Metode Pembayaran";
  const submitButtonText = mode === "create" ? "Tambah" : "Simpan";

  return (
    <Modal
      backdrop="blur"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="xl"
      placement="bottom-center"
      classNames={{
        base: "bg-white",
        header: "border-b border-gray-200",
        body: "py-6",
        footer: "border-t border-gray-200",
        closeButton: "hover:bg-gray-100 active:bg-gray-200",
      }}
      hideCloseButton
      scrollBehavior="inside"
      isDismissable={false}
    >
      <ModalContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader className="flex items-center justify-between px-4 py-3">
            <h3 className="text-base font-bold text-gray-800">{modalTitle}</h3>
            <Button
              isIconOnly
              variant="light"
              onPress={handleClose}
              className="text-gray-400 hover:text-gray-600"
              isDisabled={isSubmitting}
            >
              <HiX className="h-5 w-5" />
            </Button>
          </ModalHeader>

          <ModalBody className="relative flex max-h-[550px] flex-col gap-4 px-6">
            <Controller
              name="type"
              control={control}
              render={({ field: { value, onChange } }) => (
                <Tabs
                  defaultSelectedKey={"BANK"}
                  aria-label="Tipe Pembayaran"
                  size="md"
                  fullWidth
                  selectedKey={value}
                  onSelectionChange={onChange}
                  isDisabled={isSubmitting}
                  classNames={{
                    tabList: "bg-gray-100",
                  }}
                >
                  <Tab key="BANK" title="Bank" />
                  <Tab key="EWALLET" title="E-Wallet" />
                  <Tab key="QRIS" title="QRIS" />
                </Tabs>
              )}
            />
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Nama Bank / E-Wallet"
                  placeholder="Contoh: BCA, GoPay"
                  isRequired
                  variant="bordered"
                  isInvalid={!!errors.name}
                  errorMessage={errors.name?.message}
                  isDisabled={isSubmitting}
                  classNames={{
                    input: "text-sm",
                    label: "text-sm font-medium",
                  }}
                />
              )}
            />

            {selectedType !== "QRIS" && (
              <Controller
                name="account_identifier"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Nomor Rekening / HP"
                    placeholder="Contoh: 1234567890"
                    isRequired={true}
                    variant="bordered"
                    isInvalid={!!errors.account_identifier}
                    errorMessage={errors.account_identifier?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />
            )}
            <Controller
              name="account_holder"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Atas Nama"
                  placeholder="Contoh: John Doe"
                  isRequired={true}
                  variant="bordered"
                  isInvalid={!!errors.account_holder}
                  errorMessage={errors.account_holder?.message}
                  isDisabled={isSubmitting}
                  classNames={{
                    input: "text-sm",
                    label: "text-sm font-medium",
                  }}
                />
              )}
            />

            {/* Conditional: Show image upload for QRIS */}
            {selectedType === "QRIS" && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-900">
                  Gambar Barcode QRIS <span className="text-danger">*</span>
                </label>
                {qrisImageUrl ? (
                  // Preview Image
                  <div className="relative flex flex-col items-center gap-3 rounded-2xl border-2 border-gray-200 bg-gray-50 p-4">
                    <div className="relative w-full max-w-xs">
                      <img
                        src={qrisImageUrl}
                        alt="QRIS Preview"
                        className="h-auto w-full rounded-lg border border-gray-200"
                      />
                    </div>
                    <Button
                      color="danger"
                      variant="flat"
                      startContent={<MdDelete className="text-lg" />}
                      onPress={handleRemoveImage}
                      isDisabled={isSubmitting}
                      className="w-full max-w-xs"
                    >
                      Hapus Gambar
                    </Button>
                  </div>
                ) : (
                  // Upload Area - mudah untuk orang tua
                  <>
                    <div
                      ref={pasteAreaRef}
                      tabIndex={0}
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onFocus={() => setIsPasteAreaFocused(true)}
                      onBlur={() => setIsPasteAreaFocused(false)}
                      onClick={() => {
                        pasteAreaRef.current?.focus();
                        fileInputRef.current?.click();
                      }}
                      className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed p-8 transition-all outline-none ${
                        isDragging
                          ? "border-primary bg-primary-50"
                          : isPasteAreaFocused
                            ? "border-primary bg-primary-50 ring-primary ring-opacity-50 ring-2"
                            : "hover:border-primary hover:bg-primary-50 border-gray-300 bg-gray-50"
                      }`}
                    >
                      <div className="bg-primary-100 flex h-16 w-16 items-center justify-center rounded-full">
                        {isDragging ? (
                          <MdImage className="text-primary text-3xl" />
                        ) : (
                          <MdCloudUpload className="text-primary text-3xl" />
                        )}
                      </div>
                      <div className="flex flex-col items-center gap-1 text-center">
                        <p className="text-base font-semibold text-gray-900">
                          {isDragging
                            ? "Lepaskan untuk upload"
                            : "Klik untuk Pilih Gambar"}
                        </p>
                        <p className="text-sm text-gray-500">
                          atau seret & lepas gambar di sini
                        </p>
                        <p className="text-primary text-sm font-medium">
                          atau klik & paste (Ctrl+V / Cmd+V)
                        </p>
                        <p className="mt-2 text-xs text-gray-400">
                          Format: JPG, PNG (Maks. 5MB)
                        </p>
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                  </>
                )}
              </div>
            )}

            <Controller
              name="instructions"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  label="Instruksi Khusus (optional)"
                  placeholder="Contoh: Transfer antar bank BCA, sertakan berita 'Bayar Bunga'"
                  variant="bordered"
                  isInvalid={!!errors.instructions}
                  errorMessage={errors.instructions?.message}
                  isDisabled={isSubmitting}
                  classNames={{
                    input: "text-sm",
                    label: "text-sm font-medium",
                  }}
                />
              )}
            />

            <Controller
              name="is_active"
              control={control}
              render={({ field: { value, onChange } }) => (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-gray-100 p-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-bold text-gray-800">
                      Tampilkan Metode Ini
                    </span>
                    <span className="text-xs text-gray-500">
                      Pelanggan{" "}
                      <span className="font-bold text-gray-800">
                        {value ? "bisa" : "tidak bisa"}
                      </span>{" "}
                      melihat metode ini saat checkout.
                    </span>
                  </div>
                  <Switch
                    isSelected={value}
                    onValueChange={onChange}
                    isDisabled={isSubmitting}
                    color="primary"
                    size="md"
                  />
                </div>
              )}
            />
          </ModalBody>

          <ModalFooter className="px-6 py-4">
            <div className="flex w-full justify-end gap-3">
              <Button
                variant="light"
                onPress={handleClose}
                isDisabled={isSubmitting}
                className="min-w-20"
              >
                Batal
              </Button>
              <Button
                type="submit"
                color="primary"
                isLoading={isSubmitting}
                isDisabled={!isDirty}
                className="min-w-20"
              >
                {submitButtonText}
              </Button>
            </div>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default ModalFormPayment;
