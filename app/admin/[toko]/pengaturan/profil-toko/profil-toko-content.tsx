"use client";

import { Button } from "@heroui/button";
import { Card, CardHeader, CardBody } from "@heroui/card";
import { Input, Textarea } from "@heroui/input";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/modal";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { useForm, Controller } from "react-hook-form";
import { MdCloudUpload, MdImage, MdDelete, MdCheck } from "react-icons/md";
import {
  RiStore2Fill,
  RiMapPin2Fill,
  RiGlobalLine,
  RiTimeFill,
} from "react-icons/ri";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { BottomActionButtons } from "@/components/admin/bottom-action-buttons";
import {
  useUpdateStoreProfile,
  useGetStoreImageSignedUrl,
  useStoreBySlug,
} from "@/lib/hooks/use-stores";
import {
  StoreProfileFormData,
  storeProfileFormSchema,
} from "@/lib/schemas/store-profile";
import { createClient } from "@/lib/supabase/client";
import { getCroppedImg } from "@/lib/utils/cropImage";
import { normalizePhoneForInput } from "@/lib/utils/format-phone";
import { Store } from "@/types/store";

type ProfilTokoContentProps = {
  toko: string;
};

export function ProfilTokoContent({ toko }: ProfilTokoContentProps) {
  const supabase = createClient();
  const [storeId, setStoreId] = useState<string | null>(null);
  const [originalLogoPath, setOriginalLogoPath] = useState<string>("");

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<StoreProfileFormData>({
    resolver: zodResolver(storeProfileFormSchema),
    mode: "onChange",
  });

  const logoUrl = watch("logo_url") || "";
  const [logoFile, setLogoFile] = useState<File | Blob | null>(null);
  const [isLogoDragging, setIsLogoDragging] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoPasteAreaRef = useRef<HTMLDivElement>(null);
  const [isLogoPasteFocused, setIsLogoPasteFocused] = useState(false);

  // Cropper state
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string>("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedImageUrl, setCroppedImageUrl] = useState<string>("");

  const { mutateAsync: getSignedUrl } = useGetStoreImageSignedUrl();
  const updateMutation = useUpdateStoreProfile();

  const isSubmitting = updateMutation.isPending;

  // Fetch store data using React Query hook
  const { data: storeData } = useStoreBySlug(toko);

  useEffect(() => {
    if (!storeData) return;

    const store = storeData as Store;
    setStoreId(store.id);
    setOriginalLogoPath(store.logo_url || "");

    const loadFormData = async () => {
      let logoUrlToSet = store.logo_url ?? "";

      if (logoUrlToSet && !logoUrlToSet.startsWith("http")) {
        try {
          logoUrlToSet = await getSignedUrl({ imagePath: logoUrlToSet });
        } catch {
          console.error("Failed to get logo signed URL");
        }
      }

      reset({
        name: store.name ?? "",
        owner_name: store.owner_name ?? "",
        phone: normalizePhoneForInput(store.phone ?? ""),
        description: store.description ?? "",
        email: store.email ?? "",
        address: store.address ?? "",
        google_maps_url: store.google_maps_url ?? "",
        instagram_handle: store.instagram_handle ?? "",
        tiktok_handle: store.tiktok_handle ?? "",
        website_url: store.website_url ?? "",
        opening_hours_weekday: store.opening_hours_weekday ?? "",
        opening_hours_weekend: store.opening_hours_weekend ?? "",
        logo_url: logoUrlToSet,
        banner_url: "",
      });
    };

    loadFormData();
  }, [storeData, getSignedUrl, reset]);

  const handleLogoFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file maksimal 5MB");
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    setImageToCrop(imageUrl);
    setIsCropperOpen(true);
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      handleLogoFileSelect(file);
    },
    [handleLogoFileSelect],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsLogoDragging(false);

      const file = e.dataTransfer.files?.[0];
      if (!file) return;

      handleLogoFileSelect(file);
    },
    [handleLogoFileSelect],
  );

  const handleDragOver = useCallback(() => {
    setIsLogoDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsLogoDragging(false);
  }, []);

  const handleCropComplete = useCallback(
    (_croppedArea: unknown, croppedAreaPixels: unknown) => {
      if (!croppedAreaPixels) return;
      const croppedAreaPixelsTyped = croppedAreaPixels as {
        width: number;
        height: number;
        x: number;
        y: number;
      };

      getCroppedImg(imageToCrop, croppedAreaPixelsTyped).then(
        (croppedImage) => {
          setCroppedImageUrl(croppedImage);
        },
      );
    },
    [imageToCrop],
  );

  const handleSaveCrop = useCallback(() => {
    if (croppedImageUrl) {
      setValue("logo_url", croppedImageUrl, { shouldDirty: true });
      // Convert blob URL to File for upload
      fetch(croppedImageUrl)
        .then((res) => res.blob())
        .then((blob) => {
          const file = new File([blob], "logo.jpg", { type: "image/jpeg" });
          setLogoFile(file);
        });
    }
    setIsCropperOpen(false);
    setImageToCrop("");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedImageUrl("");
  }, [croppedImageUrl, setValue]);

  const handleCancelCrop = useCallback(() => {
    setIsCropperOpen(false);
    setImageToCrop("");
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedImageUrl("");
  }, []);

  const handleRemoveLogo = useCallback(() => {
    setValue("logo_url", "", { shouldDirty: true });
    setLogoFile(null);
    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  }, [setValue]);

  const onSubmit = useCallback(
    async (data: StoreProfileFormData) => {
      if (!storeId) {
        alert("Store ID tidak ditemukan");
        return;
      }

      updateMutation.mutate(
        {
          input: {
            storeId,
            name: data.name,
            owner_name: data.owner_name,
            phone: data.phone,
            description: data.description || null,
            email: data.email || null,
            address: data.address || null,
            google_maps_url: data.google_maps_url || null,
            instagram_handle: data.instagram_handle || null,
            tiktok_handle: data.tiktok_handle || null,
            website_url: data.website_url || null,
            opening_hours_weekday: data.opening_hours_weekday || null,
            opening_hours_weekend: data.opening_hours_weekend || null,
            logo_url: data.logo_url || null,
            banner_url: null,
          },
          logoFile: logoFile || undefined,
          bannerFile: undefined,
          oldLogoPath: originalLogoPath || undefined,
          oldBannerPath: undefined,
        },
        {
          onSuccess: (result) => {
            setLogoFile(null);
            if (result.logo_url) {
              setOriginalLogoPath(result.logo_url);
            }
          },
        },
      );
    },
    [storeId, logoFile, originalLogoPath, updateMutation],
  );

  return (
    <div className="relative flex flex-col">
      <AdminNavbar title="Profil Toko" showBackButton />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 p-4 pb-24"
      >
        {/* Logo Upload */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">Logo Toko</label>
          {logoUrl ? (
            <div className="relative flex flex-col items-center gap-3 rounded-2xl border-2 border-gray-200 bg-gray-50 p-4">
              <div className="relative h-32 w-32">
                <img
                  src={logoUrl}
                  alt="Logo Toko"
                  className="h-full w-full rounded-lg border border-gray-200 object-cover"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  color="primary"
                  variant="flat"
                  onPress={() => logoInputRef.current?.click()}
                  isDisabled={isSubmitting}
                >
                  Ganti Logo
                </Button>
                <Button
                  size="sm"
                  color="danger"
                  variant="flat"
                  startContent={<MdDelete className="text-sm" />}
                  onPress={handleRemoveLogo}
                  isDisabled={isSubmitting}
                >
                  Hapus
                </Button>
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={isSubmitting}
              />
            </div>
          ) : (
            <>
              <div
                ref={logoPasteAreaRef}
                tabIndex={0}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onFocus={() => setIsLogoPasteFocused(true)}
                onBlur={() => setIsLogoPasteFocused(false)}
                onClick={() => {
                  logoPasteAreaRef.current?.focus();
                  logoInputRef.current?.click();
                }}
                className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed p-6 transition-all outline-none ${
                  isLogoDragging
                    ? "border-primary bg-primary-50"
                    : isLogoPasteFocused
                      ? "border-primary bg-primary-50 ring-primary ring-opacity-50 ring-2"
                      : "hover:border-primary hover:bg-primary-50 border-gray-300 bg-gray-50"
                }`}
              >
                <div className="bg-primary-100 flex h-12 w-12 items-center justify-center rounded-full">
                  {isLogoDragging ? (
                    <MdImage className="text-primary text-xl" />
                  ) : (
                    <MdCloudUpload className="text-primary text-xl" />
                  )}
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                  <p className="text-sm font-semibold text-gray-900">
                    {isLogoDragging ? "Lepaskan untuk upload" : "Upload Logo"}
                  </p>
                  <p className="text-xs text-gray-500">
                    Seret & lepas, klik, atau paste (Ctrl+V / Cmd+V)
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    JPG, PNG, WEBP (Maks. 5MB) - Ratio 1:1
                  </p>
                </div>
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={isSubmitting}
              />
            </>
          )}
        </div>

        {/* Informasi Dasar */}
        <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="flex gap-3 p-0">
            <div className="bg-primary-100 text-primary rounded-xl p-2">
              <RiStore2Fill className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold">Informasi Dasar</p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="flex flex-col gap-3">
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Nama Toko"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: Bouquet Segar"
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

              <Controller
                name="owner_name"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Nama Pemilik"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: Budi Santoso"
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.owner_name}
                    errorMessage={errors.owner_name?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />

              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="No. Telepon"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: 81234567890"
                    isRequired
                    variant="bordered"
                    isInvalid={!!errors.phone}
                    errorMessage={errors.phone?.message}
                    isDisabled={isSubmitting}
                    startContent={
                      <div className="pointer-events-none flex items-center">
                        <span className="text-default-400 text-small">+62</span>
                      </div>
                    }
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />

              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    label="Deskripsi Toko"
                    placeholder="Ceritakan tentang toko Anda..."
                    variant="bordered"
                    isInvalid={!!errors.description}
                    errorMessage={errors.description?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />
            </div>
          </CardBody>
        </Card>

        {/* Kontak & Lokasi */}
        <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="flex gap-3 p-0">
            <div className="bg-primary-100 text-primary rounded-xl p-2">
              <RiMapPin2Fill className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold">Kontak & Lokasi</p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="flex flex-col gap-3">
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Email"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: toko@email.com"
                    variant="bordered"
                    isInvalid={!!errors.email}
                    errorMessage={errors.email?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />

              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    label="Alamat"
                    placeholder="Contoh: Jl. Contoh No. 123, Jakarta"
                    variant="bordered"
                    isInvalid={!!errors.address}
                    errorMessage={errors.address?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />

              <Controller
                name="google_maps_url"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Link Google Maps"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="https://maps.google.com/..."
                    variant="bordered"
                    isInvalid={!!errors.google_maps_url}
                    errorMessage={errors.google_maps_url?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />
            </div>
          </CardBody>
        </Card>

        {/* Jam Operasional */}
        <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="flex gap-3 p-0">
            <div className="bg-primary-100 text-primary rounded-xl p-2">
              <RiTimeFill className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold">Jam Operasional</p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="flex flex-col gap-3">
              <Controller
                name="opening_hours_weekday"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Senin - Jumat"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: 08:00 - 17:00"
                    variant="bordered"
                    isInvalid={!!errors.opening_hours_weekday}
                    errorMessage={errors.opening_hours_weekday?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />

              <Controller
                name="opening_hours_weekend"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Sabtu - Minggu"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: 09:00 - 15:00"
                    variant="bordered"
                    isInvalid={!!errors.opening_hours_weekend}
                    errorMessage={errors.opening_hours_weekend?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />
            </div>
          </CardBody>
        </Card>

        {/* Media Sosial */}
        <Card className="gap-4 rounded-3xl border border-gray-100 px-3 py-4.5 shadow-none">
          <CardHeader className="flex gap-3 p-0">
            <div className="bg-primary-100 text-primary rounded-xl p-2">
              <RiGlobalLine className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold">Media Sosial & Website</p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="flex flex-col gap-3">
              <Controller
                name="instagram_handle"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Instagram"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: @tokobunga"
                    variant="bordered"
                    isInvalid={!!errors.instagram_handle}
                    errorMessage={errors.instagram_handle?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />

              <Controller
                name="tiktok_handle"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="TikTok"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="Contoh: @tokobunga"
                    variant="bordered"
                    isInvalid={!!errors.tiktok_handle}
                    errorMessage={errors.tiktok_handle?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />

              <Controller
                name="website_url"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Website"
                    labelPlacement="outside-top"
                    size="lg"
                    placeholder="https://tokobunga.com"
                    variant="bordered"
                    isInvalid={!!errors.website_url}
                    errorMessage={errors.website_url?.message}
                    isDisabled={isSubmitting}
                    classNames={{
                      input: "text-sm",
                      label: "text-sm font-medium",
                    }}
                  />
                )}
              />
            </div>
          </CardBody>
        </Card>
      </form>

      <BottomActionButtons
        primaryButton={{
          label: "Simpan Perubahan",
          onClick: handleSubmit(onSubmit),
          isLoading: isSubmitting,
          isDisabled: !isDirty,
        }}
      />

      {/* Cropper Modal */}
      <Modal
        isOpen={isCropperOpen}
        onClose={handleCancelCrop}
        size="lg"
        classNames={{
          base: "bg-white",
          wrapper: "z-50",
        }}
        scrollBehavior="inside"
      >
        <ModalContent>
          <ModalHeader>Crop Logo (1:1)</ModalHeader>
          <ModalBody className="relative max-h-[50vh] overflow-y-scroll">
            <div className="flex h-80 w-full items-center justify-center bg-gray-100">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
                cropShape="round"
                showGrid
                style={{
                  containerStyle: {
                    height: "100%",
                    width: "100%",
                  },
                }}
              />
            </div>
            <div className="mt-4 flex items-center gap-4">
              <span className="text-sm text-gray-600">Zoom:</span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm text-gray-600">
                {Math.round(zoom * 100)}%
              </span>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button
              color="danger"
              variant="light"
              size="lg"
              onPress={handleCancelCrop}
              isDisabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              color="primary"
              size="lg"
              onPress={handleSaveCrop}
              startContent={<MdCheck />}
              isDisabled={!croppedImageUrl || isSubmitting}
              isLoading={isSubmitting}
            >
              Simpan
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
