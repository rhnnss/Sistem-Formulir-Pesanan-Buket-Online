"use client";

import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/modal";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback } from "react";
import { Controller, useForm } from "react-hook-form";

import { useCreateProductCatalog } from "@/lib/hooks/use-product-catalogs";
import { catalogFormSchema, type CatalogFormData } from "@/lib/schemas/catalog";

type AdminCatalogFormProps = {
  isOpen: boolean;
  onClose: () => void;
  storeId: string;
  storeSlug: string;
};

export function AdminCatalogForm({
  isOpen,
  onClose,
  storeId,
  storeSlug,
}: AdminCatalogFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CatalogFormData>({
    resolver: zodResolver(catalogFormSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      drive_url: "",
    },
  });

  const createCatalog = useCreateProductCatalog();

  const onSubmit = useCallback(
    async (data: CatalogFormData) => {
      createCatalog.mutate(
        {
          storeId,
          storeSlug,
          name: data.name,
          driveUrl: data.drive_url,
        },
        {
          onSuccess: () => {
            reset();
            onClose();
          },
        },
      );
    },
    [createCatalog, storeId, storeSlug, reset, onClose],
  );

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={handleClose}
      size="md"
      classNames={{
        base: "bg-white",
        wrapper: "z-50",
      }}
    >
      <ModalContent>
        <ModalHeader className="text-lg font-semibold">
          Tambah Katalog Baru
        </ModalHeader>

        <ModalBody>
          <form
            id="catalog-form"
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Nama Katalog"
                  placeholder="Contoh: Katalog Wedding 2026"
                  isRequired
                  variant="bordered"
                  isInvalid={!!errors.name}
                  errorMessage={errors.name?.message}
                  isDisabled={createCatalog.isPending}
                  classNames={{
                    input: "text-sm",
                    label: "text-sm font-medium text-gray-700",
                  }}
                />
              )}
            />

            <Controller
              name="drive_url"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Link Google Drive"
                  placeholder="https://drive.google.com/file/d/..."
                  isRequired
                  variant="bordered"
                  isInvalid={!!errors.drive_url}
                  errorMessage={errors.drive_url?.message}
                  isDisabled={createCatalog.isPending}
                  classNames={{
                    input: "text-sm",
                    label: "text-sm font-medium text-gray-700",
                  }}
                  description={
                    <div className="flex flex-col gap-1 text-xs text-gray-500">
                      <p>Cara share file di Google Drive:</p>
                      <ol className="ml-4 list-decimal">
                        <li>Klik tombol &quot;Share&quot; di file PDF</li>
                        <li>Pilih &quot;Anyone with the link&quot;</li>
                        <li>Copy link dan paste di sini</li>
                      </ol>
                    </div>
                  }
                />
              )}
            />
          </form>
        </ModalBody>

        <ModalFooter>
          <Button
            variant="light"
            onPress={handleClose}
            isDisabled={createCatalog.isPending}
          >
            Batal
          </Button>
          <Button
            color="primary"
            type="submit"
            form="catalog-form"
            isLoading={createCatalog.isPending}
            isDisabled={!isValid || createCatalog.isPending}
          >
            Simpan
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
