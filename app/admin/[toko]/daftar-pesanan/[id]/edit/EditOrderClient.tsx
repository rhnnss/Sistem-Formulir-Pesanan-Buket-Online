"use client";

import { addToast } from "@heroui/toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useRef, useState, useEffect } from "react";
import { useForm } from "react-hook-form";

import { AdminNavbar } from "@/components/admin/admin-navbar";
import { BottomActionButtons } from "@/components/admin/bottom-action-buttons";
import { OrderDetailsSection } from "@/components/admin/buat-form/order-details-section";
import { PriceProfitSection } from "@/components/admin/buat-form/price-profit-section";
import { ReferenceImageSection } from "@/components/admin/buat-form/reference-image-section";
import { useOrderDetail } from "@/lib/hooks/use-dashboard";
import { orderFormSchema, OrderFormData } from "@/lib/schemas/order-form";
import { createClient } from "@/lib/supabase/client";
import { formatPhoneForWA } from "@/lib/utils";
import { compressToWebP } from "@/lib/utils/image-compress";
import { formatCurrency, parseNumber } from "@/lib/utils/order-form";
import { OrderMedia } from "@/types";

export default function EditOrderPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const toko = params.toko as string;
  const id = params.id as string;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const supabase = createClient();

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  // Fetch order detail
  const { data: order, isLoading: isLoadingOrder } = useOrderDetail(id);

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    mode: "onChange",
    defaultValues: {
      referenceImage: "",
      bouquetContent: "",
      specialRequest: "",
      hargaJual: "0",
      keuntungan: "0",
      shippingCost: "0",
      isSameAsOrderer: true,
      ordererName: "",
      ordererPhone: "",
      recipientName: "",
      recipientPhone: "",
      recipientAddress: "",
      deliveryDateTime: "",
    },
  });

  // Populate form with order data when order is loaded
  useEffect(() => {
    if (order) {
      // Helper to strip country code from phone number
      const stripCountryCode = (phone: string | null | undefined): string => {
        if (!phone) return "";
        // Remove +62 or 62 prefix, keep only the number starting with 8
        return phone.replace(/^(\+62|62)/, "");
      };

      reset({
        referenceImage: "",
        bouquetContent: order.bouquet_description || "",
        specialRequest: order.special_request || "",
        hargaJual: String(order.selling_price || 0),
        keuntungan: String(order.profit || 0),
        shippingCost: String(order.order_deliveries?.shipping_cost || 0),
        isSameAsOrderer:
          !order.order_deliveries?.recipient_name ||
          order.orderer_name === order.order_deliveries?.recipient_name,
        ordererName: order.orderer_name || "",
        ordererPhone: stripCountryCode(order.orderer_phone),
        recipientName: order.order_deliveries?.recipient_name || "",
        recipientPhone: stripCountryCode(
          order.order_deliveries?.recipient_phone,
        ),
        recipientAddress: order.order_deliveries?.delivery_address || "",
        deliveryDateTime: order.event_at || "",
      });
    }
  }, [order, reset]);

  const hargaJualText = String(watch("hargaJual") ?? "0");
  const keuntunganText = String(watch("keuntungan") ?? "0");
  const shippingCostText = String(watch("shippingCost") ?? "0");

  const modal = useMemo(
    () =>
      Math.max(
        parseNumber(hargaJualText) - parseNumber(keuntunganText),
        0,
      ),
    [hargaJualText, keuntunganText],
  );

  const formattedHargaJual = useMemo(
    () => formatCurrency(parseNumber(hargaJualText)),
    [hargaJualText],
  );

  const formattedKeuntungan = useMemo(
    () => formatCurrency(parseNumber(keuntunganText)),
    [keuntunganText],
  );

  const formattedShippingCost = useMemo(
    () => formatCurrency(parseNumber(shippingCostText)),
    [shippingCostText],
  );

  const onSubmit = async (data: OrderFormData) => {
    if (!order) return;

    const sellingPrice = parseNumber(data.hargaJual);
    const profit = parseNumber(data.keuntungan);
    const estimatedCost = sellingPrice - profit;

    try {
      const { error } = await supabase
        .from("orders")
        .update({
          bouquet_description: data.bouquetContent ?? null,
          special_request: data.specialRequest || null,
          selling_price: sellingPrice,
          estimated_cost: estimatedCost,
          profit: profit,
          orderer_name: data.ordererName,
          orderer_phone: formatPhoneForWA(data.ordererPhone),
          event_at: data.deliveryDateTime || null,
        })
        .eq("id", order.id);

      if (error) throw error;

      // Update order_deliveries
      const { error: deliveryError } = await supabase
        .from("order_deliveries")
        .upsert(
          {
            order_id: order.id,
            recipient_name: data.isSameAsOrderer
              ? data.ordererName
              : data.recipientName || null,
            recipient_phone: data.isSameAsOrderer
              ? formatPhoneForWA(data.ordererPhone)
              : data.recipientPhone
                ? formatPhoneForWA(data.recipientPhone)
                : null,
            delivery_address: data.recipientAddress || null,
            shipping_cost: parseNumber(data.shippingCost || "0"),
          },
          { onConflict: "order_id" },
        );

      if (deliveryError) throw deliveryError;

      // Handle image upload if new file is selected
      if (uploadedFile) {
        const compressed = await compressToWebP(uploadedFile);
        const fileName = `${order.store_id}/orders/${order.id}/${crypto.randomUUID()}.webp`;

        const { error: uploadError } = await supabase.storage
          .from("order-media")
          .upload(fileName, compressed, {
            contentType: "image/webp",
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        // Hapus foto referensi lama dari storage dan DB jika ada
        if (existingReferenceImage) {
          // Hapus dari storage (file_path adalah path relatif, bukan URL)
          const oldPath = existingReferenceImage.file_path;
          if (oldPath && !oldPath.startsWith("http")) {
            await supabase.storage.from("order-media").remove([oldPath]);
          }
          // Hapus record lama dari DB
          await supabase
            .from("order_media")
            .delete()
            .eq("id", existingReferenceImage.id);
        }

        // Insert record foto baru
        await supabase.from("order_media").insert({
          order_id: order.id,
          type: "REFERENCE",
          file_path: fileName,
          source: "UPLOAD",
        });
      }

      // Handle hapus foto lama tanpa ganti (user klik Hapus)
      if (removeExistingImage && !uploadedFile && existingReferenceImage) {
        const oldPath = existingReferenceImage.file_path;
        if (oldPath && !oldPath.startsWith("http")) {
          await supabase.storage.from("order-media").remove([oldPath]);
        }
        await supabase
          .from("order_media")
          .delete()
          .eq("id", existingReferenceImage.id);
      }

      addToast({
        title: "Pesanan sudah diubah",
        color: "success",
      });
      // Invalidate queries to force refetch
      queryClient.invalidateQueries({ queryKey: ["order", "detail", id] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      // Navigate back to order detail
      router.back();
    } catch (error) {
      addToast({
        title:
          error instanceof Error ? error.message : "Gagal mengubah pesanan",
        color: "danger",
      });
    }
  };

  const onPasteRefImage = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) {
          if (!file.type.startsWith("image/")) {
            addToast({ title: "File harus berupa gambar", color: "danger" });
            return;
          }
          if (file.size > 10 * 1024 * 1024) {
            addToast({ title: "Ukuran file maksimal 10MB", color: "danger" });
            return;
          }
          const url = URL.createObjectURL(file);
          setValue("referenceImage", url, { shouldValidate: true });
          setUploadedFile(file);
          break;
        }
      }
    }
  };

  const onDropRefImage = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran file maksimal 10MB");
        return;
      }
      const url = URL.createObjectURL(file);
      setValue("referenceImage", url, { shouldValidate: true });
      setUploadedFile(file);
    }
  };

  const onSelectRefImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran file maksimal 10MB");
        return;
      }
      const url = URL.createObjectURL(file);
      setValue("referenceImage", url, { shouldValidate: true });
      setUploadedFile(file);
    }
  };

  // Get existing reference image
  const existingReferenceImage = order?.order_media?.find(
    (m: OrderMedia) => m.type === "REFERENCE",
  );

  // Foto baru yang dipilih user (blob URL) harus prioritas di atas foto lama
  const watchedImage = watch("referenceImage");
  // Tampilkan foto baru jika ada, lalu foto lama jika belum dihapus
  const displayImage =
    watchedImage ||
    (!removeExistingImage ? existingReferenceImage?.signed_url || "" : "");

  if (isLoadingOrder) {
    return (
      <div className="bg-default-50 flex min-h-screen items-center justify-center">
        <div className="text-default-400 text-sm">Memuat pesanan...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-default-50 flex min-h-screen items-center justify-center">
        <div className="text-default-400 text-sm">Pesanan tidak ditemukan</div>
      </div>
    );
  }

  if (order.status === "completed") {
    return (
      <div className="bg-default-50 flex min-h-screen items-center justify-center p-4">
        <div className="max-w-md rounded-2xl bg-white p-6 text-center shadow-sm">
          <h2 className="text-lg font-bold">Pesanan Sudah Selesai</h2>
          <p className="text-default-500 mt-2 text-sm">
            Pesanan yang sudah selesai tidak dapat diubah lagi.
          </p>
          <button
            onClick={() => router.back()}
            className="bg-primary mt-4 rounded-lg px-4 py-2 text-sm font-medium text-white"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <AdminNavbar title="Edit Pesanan" showBackButton={true} />
      <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 pb-28">
          <ReferenceImageSection
            control={control}
            setValue={setValue}
            errors={errors}
            referenceImage={displayImage}
            fileInputRef={fileInputRef}
            onPasteRefImage={onPasteRefImage}
            onDropRefImage={onDropRefImage}
            onSelectRefImage={onSelectRefImage}
            onRemoveImage={() => {
              setRemoveExistingImage(true);
              setUploadedFile(null);
              setValue("referenceImage", "", { shouldValidate: true });
            }}
          />

          <OrderDetailsSection
            control={control}
            errors={errors}
            setValue={setValue}
            defaultDeliveryDateTime={order.event_at || null}
          />

          <PriceProfitSection
            control={control}
            errors={errors}
            formattedHargaJual={formattedHargaJual}
            formattedKeuntungan={formattedKeuntungan}
            formattedShippingCost={formattedShippingCost}
            modal={modal}
          />
        </div>

        <BottomActionButtons
          primaryButton={{
            label: "Simpan Perubahan",
            type: "submit",
          }}
        />
      </form>
    </div>
  );
}
